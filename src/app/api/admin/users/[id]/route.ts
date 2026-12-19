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

  if (id === session.user.id) {
    return NextResponse.json(
      { error: "نمی‌توانید حساب خودتان را تغییر دهید" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user)
    return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const data: { role?: any; isActive?: boolean } = {};
    if (body.role && ["ADMIN", "SELLER", "USER"].includes(body.role)) {
      data.role = body.role;
    }
    if (typeof body.isActive === "boolean") {
      data.isActive = body.isActive;
    }
    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "داده‌ای برای تغییر نیست" }, { status: 400 });
    }

    await prisma.user.update({ where: { id }, data });

    await logAdminAction(
      session.user.id,
      "USER_UPDATE",
      `تغییر کاربر ${user.email}: ${JSON.stringify(data)}`
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("ADMIN_USER_UPDATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}
