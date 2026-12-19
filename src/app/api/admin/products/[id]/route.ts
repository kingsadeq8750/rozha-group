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
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product)
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });

  try {
    const body = await req.json();
    const data: any = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (typeof body.price === "number" && body.price > 0) data.price = body.price;
    if (body.discountPrice === null || typeof body.discountPrice === "number") {
      data.discountPrice = body.discountPrice;
    }
    if (typeof body.stock === "number" && body.stock >= 0) data.stock = body.stock;

    // محاسبه مجدد discountPercent
    const newPrice = data.price ?? product.price;
    const newDisc =
      data.discountPrice !== undefined ? data.discountPrice : product.discountPrice;
    if (newDisc && newDisc < newPrice) {
      data.discountPercent = Math.round(((newPrice - newDisc) / newPrice) * 100);
    } else {
      data.discountPercent = 0;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "داده‌ای برای تغییر نیست" }, { status: 400 });
    }

    // لاگ تغییر موجودی
    if (typeof data.stock === "number" && data.stock !== product.stock) {
      await prisma.inventoryLog.create({
        data: {
          productId: id,
          changeAmount: data.stock - product.stock,
          type: "ADJUST",
          note: "ویرایش توسط مدیر",
          adminId: session.user.id,
        },
      });
    }

    await prisma.product.update({ where: { id }, data });
    await logAdminAction(
      session.user.id,
      "PRODUCT_UPDATE",
      `ویرایش محصول ${product.name}: ${JSON.stringify(data)}`
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("ADMIN_PRODUCT_UPDATE_ERROR:", err);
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
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product)
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });

  try {
    const orderItemCount = await prisma.orderItem.count({
      where: { productId: id },
    });
    if (orderItemCount > 0) {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      await logAdminAction(
        session.user.id,
        "PRODUCT_SOFT_DELETE",
        `غیرفعال‌سازی محصول ${product.name} (دارای سفارش قبلی)`
      );
      return NextResponse.json({ ok: true, softDeleted: true });
    }

    await prisma.product.delete({ where: { id } });
    await logAdminAction(
      session.user.id,
      "PRODUCT_DELETE",
      `حذف محصول ${product.name}`
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("ADMIN_PRODUCT_DELETE_ERROR:", err);
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}
