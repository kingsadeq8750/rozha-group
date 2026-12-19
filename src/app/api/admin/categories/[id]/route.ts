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
  const cat = await prisma.category.findUnique({ where: { id } });
  if (!cat)
    return NextResponse.json({ error: "دسته‌بندی یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const data: any = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (typeof body.name === "string" && body.name.trim().length >= 2)
      data.name = body.name.trim();
    if (typeof body.icon === "string") data.icon = body.icon || null;
    if (body.parentId !== undefined)
      data.parentId = body.parentId || null;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "داده‌ای برای تغییر نیست" }, { status: 400 });
    }

    await prisma.category.update({ where: { id }, data });
    await logAdminAction(
      session.user.id,
      "CATEGORY_UPDATE",
      `ویرایش دسته‌بندی ${cat.name}`
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("ADMIN_CATEGORY_UPDATE_ERROR:", err);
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
  const cat = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { children: true, products: true } } },
  });
  if (!cat)
    return NextResponse.json({ error: "دسته‌بندی یافت نشد" }, { status: 404 });

  if (cat._count.children > 0) {
    return NextResponse.json(
      { error: "ابتدا زیر‌دسته‌ها را حذف کنید" },
      { status: 400 }
    );
  }
  if (cat._count.products > 0) {
    return NextResponse.json(
      { error: `این دسته‌بندی ${cat._count.products} محصول دارد. ابتدا محصولات را منتقل کنید` },
      { status: 400 }
    );
  }

  await prisma.category.delete({ where: { id } });
  await logAdminAction(
    session.user.id,
    "CATEGORY_DELETE",
    `حذف دسته‌بندی ${cat.name}`
  );

  return NextResponse.json({ ok: true });
}
