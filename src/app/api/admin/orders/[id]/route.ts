import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin } from "@/lib/admin-auth";

const VALID_STATUS = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const { session } = guard;

  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order)
    return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const data: any = {};

    if (body.status && VALID_STATUS.includes(body.status)) {
      data.status = body.status;
    }
    if (typeof body.trackingCode === "string") {
      data.trackingCode = body.trackingCode.trim() || null;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "داده‌ای برای تغییر نیست" }, { status: 400 });
    }

    await prisma.order.update({ where: { id }, data });

    // اعلان به کاربر در صورت تغییر وضعیت
    if (data.status && data.status !== order.status) {
      const statusLabels: Record<string, string> = {
        PAID: "پرداخت شده",
        PROCESSING: "در حال آماده‌سازی",
        SHIPPED: "ارسال شده",
        DELIVERED: "تحویل داده شده",
        CANCELLED: "لغو شده",
        RETURNED: "مرجوعی",
      };
      await prisma.notification.create({
        data: {
          userId: order.userId,
          title: "به‌روزرسانی وضعیت سفارش",
          message: `وضعیت سفارش ${order.orderNumber} به «${
            statusLabels[data.status] || data.status
          }» تغییر کرد.`,
          link: `/account/orders/${order.id}`,
        },
      });
    }

    await logAdminAction(
      session.user.id,
      "ORDER_UPDATE",
      `ویرایش سفارش ${order.orderNumber}: ${JSON.stringify(data)}`
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("ADMIN_ORDER_UPDATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}
