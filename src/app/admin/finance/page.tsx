import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  Wallet,
  TrendingUp,
  XCircle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

export const instant = false;
export const metadata = { title: "گزارش مالی" };

export default async function AdminFinancePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = sp.status || "all";

  const where: any = {};
  if (statusFilter !== "all") where.status = statusFilter;

  const [transactions, stats] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        order: {
          select: {
            orderNumber: true,
            userId: true,
            user: { select: { name: true, email: true } },
          },
        },
      },
    }),
    prisma.transaction.groupBy({
      by: ["status"],
      _sum: { amount: true },
      _count: { _all: true },
    }),
  ]);

  const statsMap: Record<string, { sum: number; count: number }> = {};
  stats.forEach((s) => {
    statsMap[s.status] = {
      sum: s._sum.amount || 0,
      count: s._count._all,
    };
  });

  const totalRevenue = statsMap["SUCCESS"]?.sum || 0;
  const successCount = statsMap["SUCCESS"]?.count || 0;
  const failedCount = statsMap["FAILED"]?.count || 0;

  const statusLabels: Record<string, string> = {
    PENDING: "در انتظار",
    SUCCESS: "موفق",
    FAILED: "ناموفق",
    REFUNDED: "مرجوع",
  };
  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    SUCCESS: "bg-green-100 text-green-700",
    FAILED: "bg-red-100 text-red-700",
    REFUNDED: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">گزارش مالی</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          تراکنش‌های مالی مارکت‌پلیس
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
            <Wallet className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold mt-2.5">
            {totalRevenue.toLocaleString("fa-IR")}
          </div>
          <div className="text-[11px] text-gray-600 font-medium">
            درآمد کل (تومان)
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">
            از {successCount.toLocaleString("fa-IR")} تراکنش موفق
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold mt-2.5">
            {successCount.toLocaleString("fa-IR")}
          </div>
          <div className="text-[11px] text-gray-600 font-medium">
            تراکنش موفق
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <XCircle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold mt-2.5">
            {failedCount.toLocaleString("fa-IR")}
          </div>
          <div className="text-[11px] text-gray-600 font-medium">
            تراکنش ناموفق
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {["all", "SUCCESS", "PENDING", "FAILED", "REFUNDED"].map((s) => (
          <Link
            key={s}
            href={s === "all" ? "/admin/finance" : `/admin/finance?status=${s}`}
            className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition ${
              statusFilter === s
                ? "bg-brand-600 text-white"
                : "bg-white border border-gray-200 text-gray-700 hover:border-brand-300"
            }`}
          >
            {s === "all" ? "همه" : statusLabels[s]}
          </Link>
        ))}
      </div>

      {transactions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <TrendingUp className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700">تراکنشی یافت نشد</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-800" dir="ltr">
                    {t.order.orderNumber}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      statusColors[t.status]
                    }`}
                  >
                    {statusLabels[t.status]}
                  </span>
                </div>
                <span className="text-xs font-extrabold text-brand-600">
                  {t.amount.toLocaleString("fa-IR")} تومان
                </span>
              </div>

              <div className="text-[11px] text-gray-600 mb-1">
                {t.order.user.name || "—"} •{" "}
                <span dir="ltr">{t.order.user.email}</span>
              </div>

              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <div>
                  {t.gateway}
                  {t.refId && (
                    <>
                      {" "}
                      • <span dir="ltr">ref: {t.refId}</span>
                    </>
                  )}
                </div>
                <div>{new Date(t.createdAt).toLocaleString("fa-IR")}</div>
              </div>

              <Link
                href={`/admin/orders/${t.orderId}`}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:underline"
              >
                مشاهده سفارش
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
