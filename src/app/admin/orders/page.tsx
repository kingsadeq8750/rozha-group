import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from "@/lib/order-utils";
import { ShoppingBag, Search, ChevronLeft } from "lucide-react";

export const instant = false;

export const metadata = { title: "مدیریت سفارش‌ها" };

const STATUS_TABS = [
  { key: "all", label: "همه" },
  { key: "PENDING", label: "در انتظار" },
  { key: "PAID", label: "پرداخت شده" },
  { key: "PROCESSING", label: "آماده‌سازی" },
  { key: "SHIPPED", label: "ارسال شده" },
  { key: "DELIVERED", label: "تحویل" },
  { key: "CANCELLED", label: "لغو شده" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = sp.status || "all";
  const q = (sp.q || "").trim();

  const where: any = {};
  if (statusFilter !== "all") where.status = statusFilter;
  if (q) {
    where.OR = [
      { orderNumber: { contains: q } },
      { user: { name: { contains: q } } },
      { user: { email: { contains: q } } },
      { user: { phone: { contains: q } } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: { select: { name: true, email: true, phone: true } },
      items: { take: 3, select: { image: true, productName: true } },
      _count: { select: { items: true } },
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">مدیریت سفارش‌ها</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {orders.length.toLocaleString("fa-IR")} سفارش
        </p>
      </div>

      <form className="flex gap-2" action="/admin/orders" method="GET">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="جستجو: شماره سفارش، نام، ایمیل، موبایل..."
            className="w-full bg-white border border-gray-200 rounded-xl pr-9 pl-3 py-2 text-xs outline-none focus:border-brand-400"
          />
        </div>
        <input type="hidden" name="status" value={statusFilter} />
        <button
          type="submit"
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
        >
          جستجو
        </button>
      </form>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {STATUS_TABS.map((t) => {
          const active = statusFilter === t.key;
          const params = new URLSearchParams();
          if (q) params.set("q", q);
          params.set("status", t.key);
          return (
            <Link
              key={t.key}
              href={`/admin/orders?${params.toString()}`}
              className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition ${
                active
                  ? "bg-brand-600 text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:border-brand-300"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <ShoppingBag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700">سفارشی یافت نشد</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/admin/orders/${o.id}`}
              className="block bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:border-brand-200 transition"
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

              <div className="text-[11px] text-gray-600 mb-2">
                {o.user.name || "—"} •{" "}
                <span dir="ltr">{o.user.email}</span>
                {o.user.phone && (
                  <>
                    {" "}
                    • <span dir="ltr">{o.user.phone}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 mb-2">
                {o.items.map((it, idx) => (
                  <img
                    key={idx}
                    src={it.image || "/placeholder.png"}
                    alt={it.productName}
                    className="w-10 h-10 rounded-lg object-cover bg-gray-50"
                  />
                ))}
                {o._count.items > 3 && (
                  <span className="text-[10px] text-gray-500">
                    +{o._count.items - 3} مورد دیگر
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">
                  {new Date(o.createdAt).toLocaleString("fa-IR")}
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
  );
}
