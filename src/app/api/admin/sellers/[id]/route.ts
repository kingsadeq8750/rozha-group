import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin } from "@/lib/admin-auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const { session } = guard;

  const { id } = await params;
  const seller = await prisma.seller.findUnique({ where: { id } });
  if (!seller)
    return NextResponse.json({ error: "فروشنده یافت نشد" }, { status: 404 });

  try {
    const { action } = await req.json();
    if (!["approve", "reject", "suspend"].includes(action))
      return NextResponse.json({ error: "action نامعتبر" }, { status: 400 });

    if (action === "approve") {
      await prisma.$transaction([
        prisma.seller.update({
          where: { id },
          data: { status: "APPROVED" },
        }),
        prisma.user.update({
          where: { id: seller.userId },
          data: { role: "SELLER" },
        }),
        prisma.notification.create({
          data: {
            userId: seller.userId,
            title: "فروشندگی شما تأیید شد 🎉",
            message: `فروشگاه «${seller.shopName}» با موفقیت تأیید شد. اکنون می‌توانید محصولات خود را ثبت کنید.`,
            link: "/seller",
          },
        }),
      ]);
      await logAdminAction(
        session.user.id,
        "SELLER_APPROVE",
        `تأیید فروشنده: ${seller.shopName} (${seller.slug})`
      );
    } else if (action === "reject") {
      await prisma.$transaction([
        prisma.seller.update({
          where: { id },
          data: { status: "REJECTED" },
        }),
        prisma.user.update({
          where: { id: seller.userId },
          data: { role: "USER" },
        }),
        prisma.notification.create({
          data: {
            userId: seller.userId,
            title: "درخواست فروشندگی رد شد",
            message: `متأسفانه درخواست فروشگاه «${seller.shopName}» تأیید نشد.`,
            link: "/seller/register",
          },
        }),
      ]);
      await logAdminAction(
        session.user.id,
        "SELLER_REJECT",
        `رد فروشنده: ${seller.shopName}`
      );
    } else {
      await prisma.seller.update({
        where: { id },
        data: { status: "SUSPENDED" },
      });
      await logAdminAction(
        session.user.id,
        "SELLER_SUSPEND",
        `تعلیق فروشنده: ${seller.shopName}`
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("ADMIN_SELLER_ACTION_ERROR:", err);
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}
