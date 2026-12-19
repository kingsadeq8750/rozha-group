import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/order-utils";
import { ArrowLeft, ShoppingBag, ChevronLeft } from "lucide-react";

export const instant = false;

export const metadata = { title: "سفارش‌های من" };

export default async function OrdersListPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: { take: 3, select: { productName: true, image: true } },
      _count: { select: { items: true } },
    },
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-extrabold text-gray-800">سفارش‌های من</h1>
          <Link
            href="/account"
            className="text-xs text-brand-600 font-medium flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            حساب کاربری
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center space-y-3">
            <ShoppingBag className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-sm font-bold text-gray-700">
              هنوز سفارشی ثبت نکرده‌اید
            </p>
            <Link
              href="/"
              className="inline-block bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              شروع خرید
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <Link
                key={o.id}
                href={`/account/orders/${o.id}`}
                className="block bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:border-brand-200 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-800" dir="ltr">
                      {o.orderNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        ORDER_STATUS_COLORS[o.status] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[o.status] || o.status}
                    </span>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  {o.items.map((it, idx) => (
                    <img
                      key={idx}
                      src={it.image || "/placeholder.png"}
                      alt=""
                      className="w-12 h-12 rounded-lg object-cover bg-gray-50"
                    />
                  ))}
                  {o._count.items > 3 && (
                    <span className="text-[10px] text-gray-500 mr-1">
                      +{o._count.items - 3} محصول دیگر
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    {new Date(o.createdAt).toLocaleDateString("fa-IR")}
                  </span>
                  <span className="font-extrabold text-brand-600">
                    {o.total.toLocaleString("fa-IR")} تومان
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
