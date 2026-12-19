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
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon)
    return NextResponse.json({ error: "کوپن یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const data: any = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "داده‌ای برای تغییر نیست" }, { status: 400 });
    }

    await prisma.coupon.update({ where: { id }, data });
    await logAdminAction(
      session.user.id,
      "COUPON_UPDATE",
      `ویرایش کوپن ${coupon.code}`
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
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon)
    return NextResponse.json({ error: "کوپن یافت نشد" }, { status: 404 });

  await prisma.coupon.delete({ where: { id } });
  await logAdminAction(
    session.user.id,
    "COUPON_DELETE",
    `حذف کوپن ${coupon.code}`
  );

  return NextResponse.json({ ok: true });
}
