import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SellerActions } from "@/components/admin/SellerActions";
import {
  Store,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  User,
  Phone,
} from "lucide-react";

export const instant = false;

export const metadata = { title: "مدیریت فروشندگان" };

const STATUS_LABELS: Record<string, string> = {
  PENDING: "در انتظار",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  SUSPENDED: "تعلیق شده",
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  SUSPENDED: "bg-gray-100 text-gray-700",
};

const STATUS_ICONS: Record<string, any> = {
  PENDING: Clock,
  APPROVED: CheckCircle2,
  REJECTED: XCircle,
  SUSPENDED: Ban,
};

export default async function AdminSellersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter =
    sp.status && ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"].includes(sp.status)
      ? sp.status
      : "PENDING";

  const [sellers, counts] = await Promise.all([
    prisma.seller.findMany({
      where: { status: statusFilter as any },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        _count: { select: { products: true } },
      },
    }),
    prisma.seller.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const countMap: Record<string, number> = {};
  counts.forEach((c) => (countMap[c.status] = c._count._all));

  const tabs = [
    { key: "PENDING", label: "در انتظار", icon: Clock },
    { key: "APPROVED", label: "تأیید شده", icon: CheckCircle2 },
    { key: "REJECTED", label: "رد شده", icon: XCircle },
    { key: "SUSPENDED", label: "تعلیق شده", icon: Ban },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">
          مدیریت فروشندگان
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          بررسی درخواست‌های فروشندگی و مدیریت فروشگاه‌های فعال
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = statusFilter === t.key;
          const count = countMap[t.key] || 0;
          return (
            <Link
              key={t.key}
              href={`/admin/sellers?status=${t.key}`}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl whitespace-nowrap transition ${
                active
                  ? "bg-brand-600 text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:border-brand-300"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
              {count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {count.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {sellers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <Store className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700">
            فروشنده‌ای در این وضعیت وجود ندارد
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sellers.map((s) => {
            const StatusIcon = STATUS_ICONS[s.status];
            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-gray-800 truncate">
                        {s.shopName}
                      </div>
                      <div className="text-[10px] text-gray-500" dir="ltr">
                        {s.slug}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 ${
                      STATUS_COLORS[s.status]
                    }`}
                  >
                    <StatusIcon className="w-3 h-3" />
                    {STATUS_LABELS[s.status]}
                  </span>
                </div>

                {s.description && (
                  <p className="text-[11px] text-gray-600 leading-relaxed mb-3 bg-gray-50 rounded-lg p-2.5">
                    {s.description}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 mb-3">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{s.user.name || "—"}</span>
                  </div>
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{s.user.email}</span>
                  </div>
                  {s.nationalId && (
                    <div className="text-[10px] text-gray-500">
                      کد ملی: <span dir="ltr">{s.nationalId}</span>
                    </div>
                  )}
                  {s.bankAccount && (
                    <div className="text-[10px] text-gray-500">
                      شبا: <span dir="ltr">{s.bankAccount}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                  <div className="text-[11px] text-gray-500">
                    {s._count.products.toLocaleString("fa-IR")} محصول •{" "}
                    {new Date(s.createdAt).toLocaleDateString("fa-IR")}
                  </div>
                  <SellerActions sellerId={s.id} status={s.status as any} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
