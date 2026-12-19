import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SellerSalesChart } from "@/components/seller/SellerSalesChart";
import {
  Users,
  ShoppingBag,
  Store,
  Package,
  DollarSign,
  AlertCircle,
  Clock,
  TrendingUp,
  ChevronLeft,
} from "lucide-react";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from "@/lib/order-utils";

export const instant = false;

export const metadata = { title: "داشبورد مدیریت" };

export default async function AdminDashboardPage() {
  const [
    usersCount,
    sellersCount,
    pendingSellers,
    productsCount,
    ordersCount,
    transactions,
    recentOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.seller.count({ where: { status: "APPROVED" } }),
    prisma.seller.count({ where: { status: "PENDING" } }),
    prisma.product.count(),
    prisma.order.count(),
    prisma.transaction.findMany({
      where: { status: "SUCCESS" },
      select: { amount: true, createdAt: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  const totalRevenue = transactions.reduce((s, t) => s + t.amount, 0);

  const days: { date: string; revenue: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const dayRevenue = transactions
      .filter(
        (t) =>
          new Date(t.createdAt) >= d && new Date(t.createdAt) < next
      )
      .reduce((s, t) => s + t.amount, 0);
    days.push({
      date: d.toLocaleDateString("fa-IR", { month: "short", day: "numeric" }),
      revenue: dayRevenue,
    });
  }

  const stats = [
    {
      label: "درآمد کل",
      value: totalRevenue.toLocaleString("fa-IR"),
      sub: "تومان (تراکنش موفق)",
      icon: DollarSign,
      color: "bg-green-50 text-green-600",
      href: "/admin/finance",
    },
    {
      label: "سفارش‌ها",
      value: ordersCount.toLocaleString("fa-IR"),
      sub: "کل سفارش‌ها",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
      href: "/admin/orders",
    },
    {
      label: "فروشندگان فعال",
      value: sellersCount.toLocaleString("fa-IR"),
      sub:
        pendingSellers > 0
          ? `${pendingSellers.toLocaleString("fa-IR")} در انتظار`
          : "همه تأییدشده",
      icon: Store,
      color: "bg-purple-50 text-purple-600",
      href: "/admin/sellers",
    },
    {
      label: "محصولات",
      value: productsCount.toLocaleString("fa-IR"),
      sub: "در مارکت‌پلیس",
      icon: Package,
      color: "bg-brand-50 text-brand-600",
      href: "/admin/products",
    },
    {
      label: "کاربران",
      value: usersCount.toLocaleString("fa-IR"),
      sub: "ثبت‌نام‌شده",
      icon: Users,
      color: "bg-amber-50 text-amber-600",
      href: "/admin/users",
    },
    {
      label: "در انتظار تأیید",
      value: pendingSellers.toLocaleString("fa-IR"),
      sub: "درخواست فروشندگی",
      icon: Clock,
      color:
        pendingSellers > 0
          ? "bg-red-50 text-red-600"
          : "bg-gray-50 text-gray-400",
      href: "/admin/sellers",
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">داشبورد مدیریت</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          نمای کلی مارکت‌پلیس روژا گروپ
        </p>
      </div>

      {pendingSellers > 0 && (
        <Link
          href="/admin/sellers"
          className="block bg-amber-50 border border-amber-200 rounded-2xl p-4 hover:bg-amber-100 transition"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="flex-1">
              <div className="font-bold text-sm text-amber-800">
                {pendingSellers.toLocaleString("fa-IR")} درخواست فروشندگی در
                انتظار بررسی
              </div>
              <div className="text-xs text-amber-700 mt-0.5">
                برای بررسی و تأیید کلیک کنید
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-amber-600" />
          </div>
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:border-brand-200 transition"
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
            </Link>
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
            href="/admin/orders"
            className="text-[11px] text-brand-600 font-medium flex items-center gap-1"
          >
            مشاهده همه
            <ChevronLeft className="w-3 h-3" />
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">
            هنوز سفارشی ثبت نشده
          </p>
        ) : (
          <div className="space-y-2">
            {recentOrders.map((o) => (
              <Link
                key={o.id}
                href={`/admin/orders/${o.id}`}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 transition"
              >
                <div>
                  <div className="text-xs font-bold text-gray-800" dir="ltr">
                    {o.orderNumber}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    {o.user.name || o.user.email}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-brand-600">
                    {o.total.toLocaleString("fa-IR")} تومان
                  </span>
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                      ORDER_STATUS_COLORS[o.status] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {ORDER_STATUS_LABELS[o.status] || o.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
