import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { zarinpalRequest } from "@/lib/zarinpal";
import { getBaseUrl } from "@/lib/order-utils";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
  }
  if (order.paymentMethod !== "zarinpal") {
    return NextResponse.json(
      { error: "این سفارش با درگاه پرداخت ثبت نشده" },
      { status: 400 }
    );
  }
  if (order.paymentStatus === "PAID") {
    return NextResponse.json({ error: "این سفارش قبلاً پرداخت شده" }, { status: 400 });
  }
  if (order.status === "CANCELLED") {
    return NextResponse.json({ error: "این سفارش لغو شده است" }, { status: 400 });
  }

  const transaction = await prisma.transaction.create({
    data: {
      orderId: order.id,
      amount: order.total,
      status: "PENDING",
      gateway: "zarinpal",
    },
  });

  const callbackUrl = `${getBaseUrl(req)}/api/payment/zarinpal/verify`;
  const zp = await zarinpalRequest({
    amountRial: order.total * 10,
    description: `تلاش مجدد پرداخت سفارش ${order.orderNumber}`,
    callbackUrl,
    email: session.user.email || undefined,
  });

  if (!zp.ok) {
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: { status: "FAILED" },
    });
    return NextResponse.json(
      { error: zp.message || "خطا در اتصال به درگاه" },
      { status: 500 }
    );
  }

  await prisma.transaction.update({
    where: { id: transaction.id },
    data: { authority: zp.authority },
  });
  await prisma.order.update({
    where: { id: order.id },
    data: { authority: zp.authority, paymentStatus: "PENDING" },
  });

  return NextResponse.json({ ok: true, redirectUrl: zp.redirectUrl });
}
