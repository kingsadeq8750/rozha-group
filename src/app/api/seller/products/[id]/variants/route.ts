import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().max(30).optional().or(z.literal("")),
  size: z.string().max(30).optional().or(z.literal("")),
  price: z.number().int().positive().optional().nullable(),
  stock: z.number().int().min(0),
  sku: z.string().max(50).optional().or(z.literal("")),
  image: z.string().url().optional().or(z.literal("")),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });

  const { id: productId } = await params;
  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });
  if (!seller || seller.status !== "APPROVED")
    return NextResponse.json({ error: "دسترسی ندارید" }, { status: 403 });

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.sellerId !== seller.id)
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "اطلاعات نامعتبر" },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const variant = await prisma.productVariant.create({
      data: {
        productId,
        name: d.name,
        color: d.color || null,
        size: d.size || null,
        price: d.price ?? null,
        stock: d.stock,
        sku: d.sku || null,
        image: d.image || null,
      },
    });

    return NextResponse.json({ ok: true, variant }, { status: 201 });
  } catch (err) {
    console.error("VARIANT_CREATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در ذخیره تنوع" }, { status: 500 });
  }
}
