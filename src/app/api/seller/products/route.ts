import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const variantSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().max(30).optional().or(z.literal("")),
  size: z.string().max(30).optional().or(z.literal("")),
  price: z.number().int().positive().optional().nullable(),
  stock: z.number().int().min(0),
  sku: z.string().max(50).optional().or(z.literal("")),
  image: z.string().url().optional().or(z.literal("")),
});

const productSchema = z.object({
  name: z.string().min(3).max(200),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "اسلاگ فقط شامل حروف انگلیسی، عدد و خط تیره")
    .optional()
    .or(z.literal("")),
  description: z.string().min(10),
  shortDesc: z.string().max(200).optional().or(z.literal("")),
  categoryId: z.string().min(1),
  brandId: z.string().optional().or(z.literal("")),
  price: z.number().int().positive("قیمت باید مثبت باشد"),
  discountPrice: z.number().int().positive().optional().nullable(),
  stock: z.number().int().min(0),
  sku: z.string().max(50).optional().or(z.literal("")),
  thumbnail: z.string().url("آدرس تصویر نامعتبر است"),
  images: z.array(z.string().url()).optional().default([]),
  skinType: z.string().max(100).optional().or(z.literal("")),
  volume: z.string().max(50).optional().or(z.literal("")),
  madeIn: z.string().max(50).optional().or(z.literal("")),
  ingredients: z.string().max(2000).optional().or(z.literal("")),
  isOrganic: z.boolean().optional().default(false),
  isCrueltyFree: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  variants: z.array(variantSchema).optional().default([]),
});

async function getApprovedSeller() {
  const session = await auth();
  if (!session?.user) return { error: "ابتدا وارد شوید", status: 401 as const };
  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });
  if (!seller) return { error: "حساب فروشنده یافت نشد", status: 403 as const };
  if (seller.status !== "APPROVED")
    return { error: "حساب فروشنده شما تأیید نشده است", status: 403 as const };
  return { seller };
}

export async function POST(req: Request) {
  const guard = await getApprovedSeller();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  const { seller } = guard;

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "اطلاعات نامعتبر" },
        { status: 400 }
      );
    }
    const d = parsed.data;

    // اسلاگ
    let slug = d.slug?.trim();
    if (!slug) {
      const base = d.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
      slug = base.length >= 3 ? base : `p-${Math.random().toString(36).slice(2, 8)}`;
    }
    let uniqueSlug = slug;
    let n = 1;
    while (await prisma.product.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${slug}-${n++}`;
    }

    // دسته‌بندی
    const category = await prisma.category.findUnique({
      where: { id: d.categoryId },
    });
    if (!category) {
      return NextResponse.json({ error: "دسته‌بندی نامعتبر است" }, { status: 400 });
    }

    // درصد تخفیف
    let discountPercent = 0;
    if (d.discountPrice && d.discountPrice < d.price) {
      discountPercent = Math.round(((d.price - d.discountPrice) / d.price) * 100);
    }

    const product = await prisma.product.create({
      data: {
        name: d.name,
        slug: uniqueSlug,
        description: d.description,
        shortDesc: d.shortDesc || null,
        categoryId: d.categoryId,
        brandId: d.brandId || null,
        sellerId: seller.id,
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
        variants: d.variants.length
          ? {
              create: d.variants.map((v) => ({
                name: v.name,
                color: v.color || null,
                size: v.size || null,
                price: v.price ?? null,
                stock: v.stock,
                sku: v.sku || null,
                image: v.image || null,
              })),
            }
          : undefined,
      },
      include: { variants: true },
    });

    // لاگ انبار اولیه
    if (product.stock > 0) {
      await prisma.inventoryLog.create({
        data: {
          productId: product.id,
          changeAmount: product.stock,
          type: "RESTOCK",
          note: "موجودی اولیه محصول",
        },
      });
    }

    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (err) {
    console.error("SELLER_PRODUCT_CREATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در ذخیره محصول" }, { status: 500 });
  }
}
