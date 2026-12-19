import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from "@/lib/order-utils";
import {
  ArrowRight,
  User,
  MapPin,
  Package,
  CreditCard,
  Clock,
  Phone,
  Mail,
} from "lucide-react";

export const instant = false;

export const metadata = { title: "جزئیات سفارش" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      items: true,
      transactions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) notFound();

  const address = order.addressSnapshot as any;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-gray-800">
          جزئیات سفارش
        </h1>
        <Link
          href="/admin/orders"
          className="text-xs text-brand-600 font-medium flex items-center gap-1"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          همه سفارش‌ها
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[11px] text-gray-500">شماره سفارش</div>
            <div className="text-sm font-extrabold text-gray-800" dir="ltr">
              {order.orderNumber}
            </div>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-lg ${
              ORDER_STATUS_COLORS[order.status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {ORDER_STATUS_LABELS[order.status] || order.status}
          </span>
        </div>
        <div className="text-xs text-gray-500 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {new Date(order.createdAt).toLocaleString("fa-IR")}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 mb-3">
            <User className="w-4 h-4 text-brand-500" />
            مشتری
          </h3>
          <div className="space-y-2 text-xs text-gray-700">
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-gray-400" />
              <span>{order.user.name || "—"}</span>
            </div>
            <div className="flex items-center gap-2" dir="ltr">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              <span>{order.user.email}</span>
            </div>
            {order.user.phone && (
              <div className="flex items-center gap-2" dir="ltr">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                <span>{order.user.phone}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 mb-3">
            <MapPin className="w-4 h-4 text-brand-500" />
            آدرس تحویل
          </h3>
          <div className="text-xs text-gray-700 leading-relaxed space-y-1">
            <div className="font-bold">{address.fullName}</div>
            <div>{address.phone}</div>
            <div className="text-gray-600">
              {address.province}، {address.city}، {address.address}
            </div>
            {address.postalCode && (
              <div className="text-gray-500">
                کد پستی: {address.postalCode}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 mb-3">
          <Package className="w-4 h-4 text-brand-500" />
          اقلام سفارش ({order.items.length.toLocaleString("fa-IR")})
        </h3>
        <div className="space-y-3">
          {order.items.map((it) => (
            <div key={it.id} className="flex items-center gap-3">
              <img
                src={it.image || "/placeholder.png"}
                alt={it.productName}
                className="w-14 h-14 rounded-lg object-cover bg-gray-50 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-gray-800 line-clamp-2 leading-relaxed">
                  {it.productName}
                </div>
                {it.variantName && (
                  <div className="text-[10px] text-gray-500">
                    تنوع: {it.variantName}
                  </div>
                )}
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {it.quantity} × {it.price.toLocaleString("fa-IR")} تومان
                </div>
              </div>
              <div className="text-xs font-extrabold text-brand-600 shrink-0">
                {it.total.toLocaleString("fa-IR")}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 mb-3">
            <CreditCard className="w-4 h-4 text-brand-500" />
            خلاصه مالی
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-500">جمع کالاها</span>
              <span>{order.subtotal.toLocaleString("fa-IR")} تومان</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>تخفیف</span>
                <span>−{order.discountAmount.toLocaleString("fa-IR")} تومان</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">ارسال</span>
              <span>
                {order.shippingCost === 0
                  ? "رایگان"
                  : `${order.shippingCost.toLocaleString("fa-IR")} تومان`}
              </span>
            </div>
            <div className="border-t border-gray-100 pt-2 mt-2 flex justify-between font-bold">
              <span>مبلغ کل</span>
              <span className="text-brand-600">
                {order.total.toLocaleString("fa-IR")} تومان
              </span>
            </div>
            <div className="text-[11px] text-gray-500 pt-1">
              روش پرداخت:{" "}
              {order.paymentMethod === "cod" ? "پرداخت در محل" : "زرین‌پال"} •{" "}
              {order.paymentStatus}
            </div>
            {order.refId && (
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>کد پیگیری بانکی</span>
                <span dir="ltr">{order.refId}</span>
              </div>
            )}
            {order.couponCode && (
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>کوپن</span>
                <span>{order.couponCode}</span>
              </div>
            )}
            {order.clubPointsUsed > 0 && (
              <div className="flex justify-between text-[11px] text-gray-500">
                <span>امتیاز استفاده‌شده</span>
                <span>{order.clubPointsUsed.toLocaleString("fa-IR")}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 mb-3">
            تغییر وضعیت سفارش
          </h3>
          <OrderStatusForm
            orderId={order.id}
            currentStatus={order.status}
            currentTrackingCode={order.trackingCode}
          />
        </div>
      </div>

      {order.customerNotes && (
         <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 mb-2">
            توضیحات مشتری
          </h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            {order.customerNotes}
          </p>
        </div>
      )}

      {order.transactions.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 mb-3">تراکنش‌ها</h3>
          <div className="space-y-2">
            {order.transactions.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50"
              >
                <div>
                  <div className="text-xs font-bold text-gray-800">
                    {t.amount.toLocaleString("fa-IR")} تومان
                  </div>
                  <div className="text-[10px] text-gray-500" dir="ltr">
                    {t.gateway} {t.refId && `• refId: ${t.refId}`}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    {new Date(t.createdAt).toLocaleString("fa-IR")}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    t.status === "SUCCESS"
                      ? "bg-green-100 text-green-700"
                      : t.status === "FAILED"
                      ? "bg-red-100 text-red-700"
                      : t.status === "REFUNDED"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
