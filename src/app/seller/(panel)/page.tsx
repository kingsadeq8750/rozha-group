import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SellerSalesChart } from "@/components/seller/SellerSalesChart";
import {
  Package,
  ShoppingBag,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  ChevronLeft,
} from "lucide-react";
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/order-utils";

export const instant = false;

export const metadata = { title: "داشبورد فروشنده" };

export default async function SellerDashboardPage() {
  const session = await auth();
  const seller = await prisma.seller.findUnique({
    where: { userId: session!.user.id },
  });
  if (!seller) return null;

  const [products, orderItems, recentOrders] = await Promise.all([
    prisma.product.findMany({
      where: { sellerId: seller.id },
      select: { id: true, stock: true, isActive: true, price: true, discountPrice: true },
    }),
    prisma.orderItem.findMany({
      where: { sellerId: seller.id },
      include: {
        order: { select: { status: true, createdAt: true } },
      },
    }),
    prisma.order.findMany({
      where: { items: { some: { sellerId: seller.id } } },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        createdAt: true,
        items: {
          where: { sellerId: seller.id },
          select: { total: true },
        },
      },
    }),
  ]);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isActive).length;
  const lowStock = products.filter((p) => p.stock <= 5 && p.isActive).length;

  const paidStatuses = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];
  const paidItems = orderItems.filter((i) => paidStatuses.includes(i.order.status));
  const totalRevenue = paidItems.reduce((s, i) => s + i.total, 0);
  const totalOrders = new Set(paidItems.map((i) => i.order)).size;

  // نمودار ۷ روز اخیر
  const days: { date: string; revenue: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const dayRevenue = paidItems
      .filter(
        (it) =>
          new Date(it.order.createdAt) >= d && new Date(it.order.createdAt) < next
      )
      .reduce((s, it) => s + it.total, 0);
    days.push({
      date: d.toLocaleDateString("fa-IR", { month: "short", day: "numeric" }),
      revenue: dayRevenue,
    });
  }

  const stats = [
    {
      label: "محصولات فعال",
      value: activeProducts,
      sub: `از ${totalProducts} محصول`,
      icon: Package,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "سفارش‌های موفق",
      value: totalOrders,
      sub: "سفارش‌های پرداخت‌شده",
      icon: ShoppingBag,
      color: "text-purple-600 bg-purple-50",
    },
    {
      label: "درآمد فروش",
      value: totalRevenue.toLocaleString("fa-IR"),
      sub: "تومان",
      icon: DollarSign,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "کم‌موجودی",
      value: lowStock,
      sub: "نیاز به شارژ",
      icon: AlertTriangle,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">داشبورد فروشنده</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          نمای کلی فروشگاه {seller.shopName}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm"
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-xl font-extrabold mt-2.5">{s.value}</div>
              <div className="text-[11px] text-gray-600 font-medium">
                {s.label}
              </div>
              <div className="text-[10px] text-gray-400 mt-0.5">{s.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-brand-500" />
            فروش ۷ روز اخیر
          </h3>
          <span className="text-[11px] text-gray-400">تومان</span>
        </div>
        <SellerSalesChart data={days} />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-gray-800">آخرین سفارش‌ها</h3>
          <Link
            href="/seller/orders"
            className="text-[11px] text-brand-600 font-medium flex items-center gap-1 hover:underline"
          >
            مشاهده همه
            <ChevronLeft className="w-3 h-3" />
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">
            هنوز سفارشی ندارید
          </p>
        ) : (
          <div className="space-y-2">
            {recentOrders.map((o) => {
              const myTotal = o.items.reduce((s, i) => s + i.total, 0);
              return (
                <Link
                  key={o.id}
                  href="/seller/orders"
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 transition"
                >
                  <div>
                    <div className="text-xs font-bold text-gray-800" dir="ltr">
                      {o.orderNumber}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-0.5">
                      {new Date(o.createdAt).toLocaleDateString("fa-IR")}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-brand-600">
                      {myTotal.toLocaleString("fa-IR")} تومان
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                        ORDER_STATUS_COLORS[o.status] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[o.status] || o.status}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
