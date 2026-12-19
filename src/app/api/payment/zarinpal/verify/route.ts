import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { zarinpalVerify } from "@/lib/zarinpal";
import { getBaseUrl, POINTS_EARN_PER_TOMAN } from "@/lib/order-utils";

export async function GET(req: Request) {
  const base = getBaseUrl(req);
  const url = new URL(req.url);
  const authority = url.searchParams.get("Authority");
  const status = url.searchParams.get("Status");

  if (!authority) {
    return NextResponse.redirect(`${base}/account/orders?payment=failed`);
  }

  const transaction = await prisma.transaction.findFirst({
    where: { authority, gateway: "zarinpal" },
    include: { order: true },
  });

  if (!transaction) {
    return NextResponse.redirect(`${base}/account/orders?payment=failed`);
  }

  // اگر قبلاً تأیید شده بود، مستقیم به موفقیت
  if (transaction.status === "SUCCESS") {
    return NextResponse.redirect(
      `${base}/account/orders/${transaction.orderId}?payment=success`
    );
  }

  if (status !== "OK") {
    await prisma.$transaction([
      prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: "FAILED" },
      }),
      prisma.order.update({
        where: { id: transaction.orderId },
        data: { paymentStatus: "FAILED" },
      }),
    ]);
    return NextResponse.redirect(
      `${base}/account/orders/${transaction.orderId}?payment=failed`
    );
  }

  const vp = await zarinpalVerify({
    authority,
    amountRial: transaction.amount * 10,
  });

  if (vp.ok) {
    const earnedPoints = Math.floor(transaction.amount / POINTS_EARN_PER_TOMAN);

    await prisma.$transaction([
      prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: "SUCCESS",
          refId: vp.refId,
          cardPan: vp.cardPan || null,
        },
      }),
      prisma.order.update({
        where: { id: transaction.orderId },
        data: {
          paymentStatus: "PAID",
          status: "PAID",
          refId: vp.refId,
        },
      }),
      prisma.user.update({
        where: { id: transaction.order.userId },
        data: { points: { increment: earnedPoints } },
      }),
      prisma.clubPoint.create({
        data: {
          userId: transaction.order.userId,
          points: earnedPoints,
          reason: `خرید موفق سفارش ${transaction.order.orderNumber}`,
          orderId: transaction.orderId,
        },
      }),
      prisma.notification.create({
        data: {
          userId: transaction.order.userId,
          title: "پرداخت موفق ✅",
          message: `سفارش ${transaction.order.orderNumber} با موفقیت پرداخت شد و ${earnedPoints} امتیاز به حساب شما اضافه شد.`,
          link: `/account/orders/${transaction.orderId}`,
        },
      }),
    ]);

    return NextResponse.redirect(
      `${base}/account/orders/${transaction.orderId}?payment=success`
    );
  } else {
    await prisma.$transaction([
      prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: "FAILED" },
      }),
      prisma.order.update({
        where: { id: transaction.orderId },
        data: { paymentStatus: "FAILED" },
      }),
    ]);
    return NextResponse.redirect(
      `${base}/account/orders/${transaction.orderId}?payment=failed`
    );
  }
}
