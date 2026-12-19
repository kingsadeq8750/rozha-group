import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from "@/lib/order-utils";
import { ShoppingBag, Phone, User } from "lucide-react";

export const instant = false;

export const metadata = { title: "سفارش‌های من" };

export default async function SellerOrdersPage() {
  const session = await auth();
  const seller = await prisma.seller.findUnique({
    where: { userId: session!.user.id },
  });
  if (!seller) return null;

  const orders = await prisma.order.findMany({
    where: { items: { some: { sellerId: seller.id } } },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      createdAt: true,
      user: { select: { name: true, phone: true } },
      items: {
        where: { sellerId: seller.id },
        select: {
          id: true,
          productName: true,
          variantName: true,
          price: true,
          quantity: true,
          total: true,
          image: true,
        },
      },
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">سفارش‌های من</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {orders.length.toLocaleString("fa-IR")} سفارش حاوی محصولات شما
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <ShoppingBag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700">هنوز سفارشی ندارید</p>
          <p className="text-xs text-gray-500 mt-1">
            به محض ثبت اولین سفارش، اینجا نمایش داده می‌شود
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const myTotal = o.items.reduce((s, i) => s + i.total, 0);
            return (
              <div
                key={o.id}
                className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                  <div>
                    <div className="text-xs font-bold text-gray-800" dir="ltr">
                      {o.orderNumber}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-0.5">
                      {new Date(o.createdAt).toLocaleString("fa-IR")}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-md ${
                      ORDER_STATUS_COLORS[o.status] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {ORDER_STATUS_LABELS[o.status] || o.status}
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-3 text-xs">
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-gray-700 font-medium">
                    {o.user.name || "کاربر"}
                  </span>
                  {o.user.phone && (
                    <>
                      <Phone className="w-3.5 h-3.5 text-gray-400 mr-1" />
                      <span className="text-gray-700" dir="ltr">
                        {o.user.phone}
                      </span>
                    </>
                  )}
                </div>

                <div className="space-y-2 mb-3">
                  {o.items.map((it) => (
                    <div key={it.id} className="flex items-center gap-2">
                      <img
                        src={it.image || "/placeholder.png"}
                        alt={it.productName}
                        className="w-10 h-10 rounded-lg object-cover bg-gray-50 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-bold text-gray-800 line-clamp-1">
                          {it.productName}
                        </div>
                        {it.variantName && (
                          <div className="text-[10px] text-gray-500">
                            تنوع: {it.variantName}
                          </div>
                        )}
                        <div className="text-[10px] text-gray-500">
                          {it.quantity} × {it.price.toLocaleString("fa-IR")} تومان
                        </div>
                      </div>
                      <div className="text-xs font-extrabold text-brand-600 shrink-0">
                        {it.total.toLocaleString("fa-IR")}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between bg-brand-50 rounded-xl px-3 py-2">
                  <span className="text-[11px] font-bold text-gray-700">
                    سهم شما از این سفارش:
                  </span>
                  <span className="text-sm font-extrabold text-brand-600">
                    {myTotal.toLocaleString("fa-IR")} تومان
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
