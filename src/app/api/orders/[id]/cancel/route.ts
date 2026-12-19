import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
  }

  if (!["PENDING"].includes(order.status)) {
    return NextResponse.json(
      { error: "فقط سفارش‌های در انتظار پرداخت قابل لغو هستند" },
      { status: 400 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", paymentStatus: "CANCELLED" },
    });

    // برگرداندن موجودی
    for (const it of order.items) {
      if (it.variantId) {
        await tx.productVariant.update({
          where: { id: it.variantId },
          data: { stock: { increment: it.quantity } },
        });
      }
      await tx.product.update({
        where: { id: it.productId },
        data: {
          stock: { increment: it.quantity },
          soldCount: { decrement: it.quantity },
        },
      });
      await tx.inventoryLog.create({
        data: {
          productId: it.productId,
          variantId: it.variantId,
          changeAmount: it.quantity,
          type: "RETURN",
          note: `لغو سفارش ${order.orderNumber}`,
        },
      });
    }

    // برگرداندن امتیاز استفاده‌شده
    if (order.clubPointsUsed > 0) {
      await tx.user.update({
        where: { id: order.userId },
        data: { points: { increment: order.clubPointsUsed } },
      });
      await tx.clubPoint.create({
        data: {
          userId: order.userId,
          points: order.clubPointsUsed,
          reason: `بازگشت امتیاز لغو سفارش ${order.orderNumber}`,
          orderId: order.id,
        },
      });
    }
  });

  return NextResponse.json({ ok: true });
}
