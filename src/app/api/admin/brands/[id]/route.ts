import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin } from "@/lib/admin-auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const { session } = guard;

  const { id } = await params;
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand)
    return NextResponse.json({ error: "برند یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const data: any = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (typeof body.name === "string" && body.name.trim().length >= 2)
      data.name = body.name.trim();
    if (typeof body.logo === "string") data.logo = body.logo || null;
    if (typeof body.country === "string") data.country = body.country || null;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "داده‌ای برای تغییر نیست" }, { status: 400 });
    }

    await prisma.brand.update({ where: { id }, data });
    await logAdminAction(
      session.user.id,
      "BRAND_UPDATE",
      `ویرایش برند ${brand.name}`
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const { session } = guard;

  const { id } = await params;
  const brand = await prisma.brand.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!brand)
    return NextResponse.json({ error: "برند یافت نشد" }, { status: 404 });

  if (brand._count.products > 0) {
    return NextResponse.json(
      { error: `این برند ${brand._count.products} محصول دارد` },
      { status: 400 }
    );
  }

  await prisma.brand.delete({ where: { id } });
  await logAdminAction(
    session.user.id,
    "BRAND_DELETE",
    `حذف برند ${brand.name}`
  );

  return NextResponse.json({ ok: true });
}
