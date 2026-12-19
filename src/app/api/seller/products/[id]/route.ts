import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  name: z.string().min(3).max(200),
  description: z.string().min(10),
  shortDesc: z.string().max(200).optional().or(z.literal("")),
  categoryId: z.string().min(1),
  brandId: z.string().optional().or(z.literal("")),
  price: z.number().int().positive(),
  discountPrice: z.number().int().positive().optional().nullable(),
  stock: z.number().int().min(0),
  sku: z.string().max(50).optional().or(z.literal("")),
  thumbnail: z.string().url(),
  images: z.array(z.string().url()).optional().default([]),
  skinType: z.string().max(100).optional().or(z.literal("")),
  volume: z.string().max(50).optional().or(z.literal("")),
  madeIn: z.string().max(50).optional().or(z.literal("")),
  ingredients: z.string().max(2000).optional().or(z.literal("")),
  isOrganic: z.boolean().optional().default(false),
  isCrueltyFree: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

async function getSellerForProduct(productId: string, userId: string) {
  const seller = await prisma.seller.findUnique({ where: { userId } });
  if (!seller || seller.status !== "APPROVED") return null;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.sellerId !== seller.id) return null;
  return { seller, product };
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });

  const { id } = await params;
  const ctx = await getSellerForProduct(id, session.user.id);
  if (!ctx)
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "اطلاعات نامعتبر" },
        { status: 400 }
      );
    }
    const d = parsed.data;

    let discountPercent = 0;
    if (d.discountPrice && d.discountPrice < d.price) {
      discountPercent = Math.round(((d.price - d.discountPrice) / d.price) * 100);
    }

    // بررسی تغییر موجودی برای لاگ
    const stockDiff = d.stock - ctx.product.stock;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: d.name,
        description: d.description,
        shortDesc: d.shortDesc || null,
        categoryId: d.categoryId,
        brandId: d.brandId || null,
        price: d.price,
        discountPrice: d.discountPrice ?? null,
        discountPercent,
        stock: d.stock,
        sku: d.sku || null,
        thumbnail: d.thumbnail,
        images: d.images.length ? d.images : [d.thumbnail],
        skinType: d.skinType || null,
        volume: d.volume || null,
        madeIn: d.madeIn || null,
        ingredients: d.ingredients || null,
        isOrganic: d.isOrganic,
        isCrueltyFree: d.isCrueltyFree,
        isActive: d.isActive,
      },
    });

    if (stockDiff !== 0) {
      await prisma.inventoryLog.create({
        data: {
          productId: id,
          changeAmount: stockDiff,
          type: "ADJUST",
          note: "ویرایش محصول توسط فروشنده",
        },
      });
    }

    return NextResponse.json({ ok: true, product: updated });
  } catch (err) {
    console.error("SELLER_PRODUCT_UPDATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در ویرایش محصول" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });

  const { id } = await params;
  const ctx = await getSellerForProduct(id, session.user.id);
  if (!ctx)
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });

  // بررسی سفارش‌های موجود: اگر محصول در سفارش استفاده شده، غیرفعال می‌کنیم
  const orderItemCount = await prisma.orderItem.count({
    where: { productId: id },
  });
  if (orderItemCount > 0) {
    await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({
      ok: true,
      softDeleted: true,
      message: "محصول به‌خاطر داشتن سفارش قبلی غیرفعال شد",
    });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
