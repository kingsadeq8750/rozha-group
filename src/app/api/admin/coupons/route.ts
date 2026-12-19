import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin } from "@/lib/admin-auth";

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const { session } = guard;

  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    if (code.length < 3) {
      return NextResponse.json({ error: "کد کوپن حداقل ۳ کاراکتر" }, { status: 400 });
    }

    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json({ error: "این کد قبلاً ثبت شده" }, { status: 409 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        description: body.description || null,
        discountPercent: body.discountPercent || null,
        discountAmount: body.discountAmount || null,
        minAmount: body.minAmount || null,
        maxDiscount: body.maxDiscount || null,
        usageLimit: body.usageLimit || null,
        perUserLimit: body.perUserLimit || 1,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isActive: body.isActive !== false,
      },
    });

    await logAdminAction(
      session.user.id,
      "COUPON_CREATE",
      `ایجاد کوپن ${coupon.code}`
    );

    return NextResponse.json({ ok: true, coupon }, { status: 201 });
  } catch (err) {
    console.error("ADMIN_COUPON_CREATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}
