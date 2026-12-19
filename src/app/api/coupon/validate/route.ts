import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  try {
    const { code, subtotal } = await req.json();
    if (!code || typeof code !== "string") {
      return NextResponse.json({ error: "کد کوپن را وارد کنید" }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { error: "کد تخفیف نامعتبر است" },
        { status: 400 }
      );
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "کد تخفیف منقضی شده است" },
        { status: 400 }
      );
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json(
        { error: "ظرفیت استفاده از این کوپن تکمیل شده" },
        { status: 400 }
      );
    }

    if (coupon.minAmount && subtotal < coupon.minAmount) {
      return NextResponse.json(
        {
          error: `حداقل مبلغ سفارش برای این کوپن ${coupon.minAmount.toLocaleString(
            "fa-IR"
          )} تومان است`,
        },
        { status: 400 }
      );
    }

    const userUsage = await prisma.order.count({
      where: { userId: session.user.id, couponCode: coupon.code },
    });

    if (coupon.perUserLimit && userUsage >= coupon.perUserLimit) {
      return NextResponse.json(
        { error: "شما قبلاً از این کد تخفیف استفاده کرده‌اید" },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (coupon.discountPercent) {
      discountAmount = Math.floor((subtotal * coupon.discountPercent) / 100);
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else if (coupon.discountAmount) {
      discountAmount = coupon.discountAmount;
    }

    if (discountAmount > subtotal) discountAmount = subtotal;

    return NextResponse.json({
      ok: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountPercent: coupon.discountPercent,
      },
      discountAmount,
    });
  } catch (err) {
    console.error("COUPON_VALIDATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در بررسی کوپن" }, { status: 500 });
  }
}
