import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    const session = await auth();

    await Promise.all([
      prisma.productView.create({
        data: { productId, userId: session?.user?.id ?? null },
      }),
      prisma.product.update({
        where: { id: productId },
        data: { views: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("VIEW_ERROR:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
