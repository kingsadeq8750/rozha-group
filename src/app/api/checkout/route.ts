import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { zarinpalRequest } from "@/lib/zarinpal";
import {
  calcShipping,
  generateOrderNumber,
  getBaseUrl,
  MAX_POINTS_USAGE_PERCENT,
  POINT_VALUE_TOMAN,
} from "@/lib/order-utils";

type CartItemInput = {
  productId: string;
  variantId?: string | null;
  quantity: number;
};

const bodySchema = {
  validate(body: any): { ok: boolean; error?: string; data?: any } {
    if (!body || !Array.isArray(body.items) || body.items.length === 0) {
      return { ok: false, error: "سبد خرید خالی است" };
    }
    if (!body.addressId || typeof body.addressId !== "string") {
      return { ok: false, error: "آدرس را انتخاب کنید" };
    }
    if (!["zarinpal", "cod"].includes(body.paymentMethod)) {
      return { ok: false, error: "روش پرداخت نامعتبر است" };
    }
    const items: CartItemInput[] = body.items.map((i: any) => ({
      productId: String(i.productId || ""),
      variantId: i.variantId ? String(i.variantId) : null,
      quantity: Math.max(1, parseInt(i.quantity) || 1),
    }));
    if (items.some((i) => !i.productId)) {
      return { ok: false, error: "محصول نامعتبر در سبد" };
    }
    return { ok: true, data: { ...body, items } };
  },
};

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = bodySchema.validate(body);
    if (!parsed.ok || !parsed.data) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const { items, addressId, couponCode, pointsToUse, paymentMethod, customerNotes } =
      parsed.data as {
        items: CartItemInput[];
        addressId: string;
        couponCode?: string;
        pointsToUse?: number;
        paymentMethod: "zarinpal" | "cod";
        customerNotes?: string;
      };

    // 1. اعتبارسنجی آدرس
    const address = await prisma.address.findUnique({
      where: { id: addressId },
    });
    if (!address || address.userId !== session.user.id) {
      return NextResponse.json({ error: "آدرس نامعتبر است" }, { status: 400 });
    }

    // 2. خواندن محصولات از دیتابیس (به قیمت‌های کلاینت اعتماد نمی‌کنیم)
    const productIds = [...new Set(items.map((i) => i.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: {
        variants: { where: { isActive: true } },
        seller: { select: { id: true } },
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    // 3. ساخت آیتم‌های سفارش + بررسی موجودی
    type OrderItemBuild = {
      productId: string;
      variantId: string | null;
      sellerId: string;
      productName: string;
      variantName: string | null;
      price: number;
      quantity: number;
      total: number;
      image: string | null;
    };

    const itemsToCreate: OrderItemBuild[] = [];
    let subtotal = 0;

    for (const it of items) {
      const p = productMap.get(it.productId);
      if (!p) {
        return NextResponse.json(
          { error: "یکی از محصولات سبد دیگر در دسترس نیست" },
          { status: 400 }
        );
      }

      let price = p.discountPrice ?? p.price;
      let stock = p.stock;
      let variantName: string | null = null;
      let variantId: string | null = null;
      let image: string | null = p.thumbnail;

      if (it.variantId) {
        const v = p.variants.find((vv) => vv.id === it.variantId);
        if (!v) {
          return NextResponse.json(
            { error: `تنوع انتخاب‌شده برای «${p.name}» معتبر نیست` },
            { status: 400 }
          );
        }
        if (v.stock < it.quantity) {
          return NextResponse.json(
            { error: `موجودی «${p.name} - ${v.name}» کافی نیست` },
            { status: 400 }
          );
        }
        variantId = v.id;
        variantName = v.name;
        stock = v.stock;
        if (v.price) price = v.price;
        if (v.image) image = v.image;
      } else {
        if (p.stock < it.quantity) {
          return NextResponse.json(
            { error: `موجودی «${p.name}» کافی نیست` },
            { status: 400 }
          );
        }
      }

      const lineTotal = price * it.quantity;
      subtotal += lineTotal;

      itemsToCreate.push({
        productId: p.id,
        variantId,
        sellerId: p.sellerId,
        productName: p.name,
        variantName,
        price,
        quantity: it.quantity,
        total: lineTotal,
        image,
      });
    }

    // 4. کوپن
    let discountAmount = 0;
    let coupon: any = null;
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });
      if (
        !coupon ||
        !coupon.isActive ||
        (coupon.expiresAt && coupon.expiresAt < new Date()) ||
        (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
      ) {
        return NextResponse.json({ error: "کد تخفیف نامعتبر است" }, { status: 400 });
      }
      if (coupon.minAmount && subtotal < coupon.minAmount) {
        return NextResponse.json(
          { error: "مبلغ سفارش کمتر از حداقل مجاز کوپن است" },
          { status: 400 }
        );
      }
      const usedByUser = await prisma.order.count({
        where: { userId: session.user.id, couponCode: coupon.code },
      });
      if (coupon.perUserLimit && usedByUser >= coupon.perUserLimit) {
        return NextResponse.json(
          { error: "شما قبلاً از این کوپن استفاده کرده‌اید" },
          { status: 400 }
        );
      }
      if (coupon.discountPercent) {
        discountAmount = Math.floor((subtotal * coupon.discountPercent) / 100);
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
      } else if (coupon.discountAmount) {
        discountAmount = coupon.discountAmount;
      }
      if (discountAmount > subtotal) discountAmount = subtotal;
    }

    // 5. امتیاز باشگاه
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { points: true },
    });
    const maxPointsByRule = Math.floor(
      ((subtotal - discountAmount) * MAX_POINTS_USAGE_PERCENT) /
        POINT_VALUE_TOMAN
    );
    const pointsToApply = Math.max(
      0,
      Math.min(
        parseInt(String(pointsToUse ?? 0)) || 0,
        user?.points ?? 0,
        maxPointsByRule
      )
    );
    const pointsDiscountToman = pointsToApply * POINT_VALUE_TOMAN;

    // 6. جمع نهایی
    const afterDiscount = Math.max(0, subtotal - discountAmount - pointsDiscountToman);
    const shippingCost = calcShipping(afterDiscount);
    const total = afterDiscount + shippingCost;

    if (total <= 0) {
      return NextResponse.json(
        { error: "مبلغ سفارش نامعتبر است" },
        { status: 400 }
      );
    }

    // 7. ساخت سفارش در تراکنش اتمیک
    const orderNumber = generateOrderNumber();

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: session.user.id,
          addressSnapshot: {
            title: address.title,
            fullName: address.fullName,
            phone: address.phone,
            province: address.province,
            city: address.city,
            address: address.address,
            postalCode: address.postalCode,
            lat: address.lat,
            lng: address.lng,
          },
          subtotal,
          discountAmount: discountAmount + pointsDiscountToman,
          shippingCost,
          taxAmount: 0,
          total,
          couponCode: coupon?.code || null,
          clubPointsUsed: pointsToApply,
          status: "PENDING",
          paymentMethod,
          paymentStatus: paymentMethod === "cod" ? "COD" : "PENDING",
          customerNotes: customerNotes || null,
          items: { create: itemsToCreate },
        },
        include: { items: true },
      });

      // کاهش موجودی + لاگ انبار + افزایش فروش
      for (const it of itemsToCreate) {
        if (it.variantId) {
          await tx.productVariant.update({
            where: { id: it.variantId },
            data: { stock: { decrement: it.quantity } },
          });
        }
        await tx.product.update({
          where: { id: it.productId },
          data: {
            stock: { decrement: it.quantity },
            soldCount: { increment: it.quantity },
          },
        });
        await tx.inventoryLog.create({
          data: {
            productId: it.productId,
            variantId: it.variantId,
            changeAmount: -it.quantity,
            type: "ORDER",
            note: `سفارش ${orderNumber}`,
          },
        });
      }

      if (coupon) {
        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      if (pointsToApply > 0) {
        await tx.user.update({
          where: { id: session.user.id },
          data: { points: { decrement: pointsToApply } },
        });
        await tx.clubPoint.create({
          data: {
            userId: session.user.id,
            points: -pointsToApply,
            reason: `استفاده در سفارش ${orderNumber}`,
            orderId: created.id,
          },
        });
      }

      return created;
    });

    // 8. اگر زرین‌پال است، درخواست پرداخت بزن
    if (paymentMethod === "zarinpal") {
      const transaction = await prisma.transaction.create({
        data: {
          orderId: order.id,
          amount: total,
          status: "PENDING",
          gateway: "zarinpal",
        },
      });

      const callbackUrl = `${getBaseUrl(req)}/api/payment/zarinpal/verify`;
      const zp = await zarinpalRequest({
        amountRial: total * 10,
        description: `پرداخت سفارش ${orderNumber} - روژا گروپ`,
        callbackUrl,
        mobile: address.phone,
        email: session.user.email || undefined,
      });

      if (!zp.ok) {
        await prisma.transaction.update({
          where: { id: transaction.id },
          data: { status: "FAILED" },
        });
        await prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: "FAILED" },
        });
        return NextResponse.json(
          { error: zp.message || "خطا در اتصال به درگاه" },
          { status: 500 }
        );
      }

      await prisma.transaction.update({
        where: { id: transaction.id },
        data: { authority: zp.authority },
      });
      await prisma.order.update({
        where: { id: order.id },
        data: { authority: zp.authority },
      });

      return NextResponse.json({
        ok: true,
        orderId: order.id,
        redirectUrl: zp.redirectUrl,
      });
    }

    // COD
    return NextResponse.json({
      ok: true,
      orderId: order.id,
      redirectUrl: `/account/orders/${order.id}?payment=cod`,
    });
  } catch (err) {
    console.error("CHECKOUT_ERROR:", err);
    return NextResponse.json(
      { error: "خطا در ثبت سفارش. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
