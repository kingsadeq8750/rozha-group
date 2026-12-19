"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { RefreshCw, XCircle, Loader2 } from "lucide-react";

type Props = {
  orderId: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
};

export function OrderActions({
  orderId,
  paymentMethod,
  paymentStatus,
  status,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const canRetryPayment =
    paymentMethod === "zarinpal" &&
    paymentStatus !== "PAID" &&
    status !== "CANCELLED";
  const canCancel = status === "PENDING";

  async function retryPayment() {
    setLoading("retry");
    try {
      const res = await fetch(`/api/orders/${orderId}/retry-payment`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا در درخواست پرداخت");
        return;
      }
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      }
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(null);
    }
  }

  async function cancelOrder() {
    if (!confirm("مطمئنید می‌خواهید این سفارش را لغو کنید؟")) return;
    setLoading("cancel");
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا در لغو سفارش");
        return;
      }
      toast.success("سفارش لغو شد");
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(null);
    }
  }

  if (!canRetryPayment && !canCancel) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {canRetryPayment && (
        <button
          onClick={retryPayment}
          disabled={loading === "retry"}
          className="flex items-center gap-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-3 py-2 rounded-lg disabled:opacity-60"
        >
          {loading === "retry" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          تلاش مجدد پرداخت
        </button>
      )}
      {canCancel && (
        <button
          onClick={cancelOrder}
          disabled={loading === "cancel"}
          className="flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg disabled:opacity-60"
        >
          {loading === "cancel" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <XCircle className="w-3.5 h-3.5" />
          )}
          لغو سفارش
        </button>
      )}
    </div>
  );
}
