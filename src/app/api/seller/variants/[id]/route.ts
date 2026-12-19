import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });

  const { id } = await params;
  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });
  if (!seller || seller.status !== "APPROVED")
    return NextResponse.json({ error: "دسترسی ندارید" }, { status: 403 });

  const variant = await prisma.productVariant.findUnique({
    where: { id },
    include: { product: { select: { sellerId: true } } },
  });
  if (!variant || variant.product.sellerId !== seller.id)
    return NextResponse.json({ error: "تنوع یافت نشد" }, { status: 404 });

  await prisma.productVariant.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
