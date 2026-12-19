import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { ClearCartOnSuccess } from "@/components/orders/ClearCartOnSuccess";
import { OrderActions } from "@/components/orders/OrderActions";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/order-utils";
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Package,
  CreditCard,
  Clock,
} from "lucide-react";

export const instant = false;

const TIMELINE_STEPS = [
  { key: "PENDING", label: "ثبت سفارش", emoji: "📝" },
  { key: "PAID", label: "پرداخت", emoji: "💳" },
  { key: "PROCESSING", label: "آماده‌سازی", emoji: "📦" },
  { key: "SHIPPED", label: "ارسال", emoji: "🚚" },
  { key: "DELIVERED", label: "تحویل", emoji: "✅" },
];

function getStepIndex(status: string) {
  if (status === "CANCELLED" || status === "RETURNED") return -1;
  const idx = TIMELINE_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account/orders");

  const { id } = await params;
  const sp = await searchParams;
  const paymentResult = sp.payment;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      transactions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order || order.userId !== session.user.id) notFound();

  const address = order.addressSnapshot as any;
  const stepIdx = getStepIndex(order.status);
  const isSuccess = paymentResult === "success";
  const isFailed = paymentResult === "failed";

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      {isSuccess && <ClearCartOnSuccess when={true} />}

      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-gray-800">
            جزئیات سفارش
          </h1>
          <Link
            href="/account/orders"
            className="text-xs text-brand-600 font-medium flex items-center gap-1"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            همه سفارش‌ها
          </Link>
        </div>

        {isSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
            <div>
              <div className="font-bold text-sm text-green-800">
                پرداخت با موفقیت انجام شد 🎉
              </div>
              <div className="text-xs text-green-700 mt-0.5">
                سفارش شما ثبت شد و به زودی آماده‌سازی می‌شود.
              </div>
            </div>
          </div>
        )}

        {isFailed && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
            <div>
              <div className="font-bold text-sm text-red-800">
                پرداخت ناموفق بود
              </div>
              <div className="text-xs text-red-700 mt-0.5">
                می‌توانید از دکمه زیر دوباره تلاش کنید یا سفارش را لغو کنید.
              </div>
            </div>
          </div>
        )}

        {paymentResult === "cod" && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0" />
            <div>
              <div className="font-bold text-sm text-blue-800">
                سفارش با پرداخت در محل ثبت شد
              </div>
              <div className="text-xs text-blue-700 mt-0.5">
                مبلغ سفارش را هنگام تحویل به مأمور پرداخت کنید.
              </div>
            </div>
          </div>
        )}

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

          <div className="text-xs text-gray-500 flex items-center gap-1.5 mb-3">
            <Clock className="w-3.5 h-3.5" />
            {new Date(order.createdAt).toLocaleString("fa-IR")}
          </div>

          <OrderActions
            orderId={order.id}
            paymentMethod={order.paymentMethod}
            paymentStatus={order.paymentStatus}
            status={order.status}
          />
        </div>

        {stepIdx >= 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <h3 className="font-bold text-sm text-gray-800 mb-4">
              وضعیت سفارش
            </h3>
            <div className="flex items-center justify-between relative">
              <div className="absolute top-5 right-5 left-5 h-0.5 bg-gray-200 -z-0" />
              <div
                className="absolute top-5 right-5 h-0.5 bg-brand-500 transition-all"
                style={{
                  width: `calc(${(stepIdx / (TIMELINE_STEPS.length - 1)) * 100}% - 20px)`,
                }}
              />
              {TIMELINE_STEPS.map((step, idx) => {
                const active = idx <= stepIdx;
                return (
                  <div
                    key={step.key}
                    className="flex flex-col items-center relative z-10 flex-1"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-base ${
                        active
                          ? "bg-brand-500 text-white shadow"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {step.emoji}
                    </div>
                    <div
                      className={`text-[10px] font-medium mt-1.5 text-center ${
                        active ? "text-gray-800" : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 mb-3">
            <Package className="w-4 h-4 text-brand-500" />
            اقلام سفارش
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
              <div className="text-gray-500">کد پستی: {address.postalCode}</div>
            )}
          </div>
        </div>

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
              <span className="text-gray-500">هزینه ارسال</span>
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
            {order.refId && (
              <div className="flex justify-between text-[11px] text-gray-500 pt-1">
                <span>کد پیگیری بانکی</span>
                <span dir="ltr">{order.refId}</span>
              </div>
            )}
          </div>
        </div>

        {order.customerNotes && (
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <h3 className="font-bold text-sm text-gray-800 mb-2">
              توضیحات شما
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              {order.customerNotes}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
