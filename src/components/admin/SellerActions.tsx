"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, X, Ban, RotateCcw, Loader2 } from "lucide-react";

type Props = {
  sellerId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
};

export function SellerActions({ sellerId, status }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function act(action: "approve" | "reject" | "suspend") {
    const messages: Record<string, string> = {
      approve: "فروشنده تأیید شود؟ (نقش کاربر به فروشنده تغییر می‌کند)",
      reject: "درخواست رد شود؟",
      suspend: "فروشنده تعلیق شود؟",
    };
    if (!confirm(messages[action])) return;

    setLoading(action);
    try {
      const res = await fetch(`/api/admin/sellers/${sellerId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("انجام شد ✅");
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(null);
    }
  }

  const disabled = loading !== null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {status === "PENDING" && (
        <>
          <button
            onClick={() => act("approve")}
            disabled={disabled}
            className="flex items-center gap-1 text-[11px] font-bold text-white bg-green-600 hover:bg-green-700 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
          >
            {loading === "approve" ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Check className="w-3 h-3" />
            )}
            تأیید
          </button>
          <button
            onClick={() => act("reject")}
            disabled={disabled}
            className="flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
          >
            {loading === "reject" ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <X className="w-3 h-3" />
            )}
            رد
          </button>
        </>
      )}
      {status === "APPROVED" && (
        <button
          onClick={() => act("suspend")}
          disabled={disabled}
          className="flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
        >
          {loading === "suspend" ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Ban className="w-3 h-3" />
          )}
          تعلیق
        </button>
      )}
      {status === "SUSPENDED" && (
        <button
          onClick={() => act("approve")}
          disabled={disabled}
          className="flex items-center gap-1 text-[11px] font-bold text-green-700 bg-green-50 hover:bg-green-100 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
        >
          {loading === "approve" ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <RotateCcw className="w-3 h-3" />
          )}
          رفع تعلیق
        </button>
      )}
      {status === "REJECTED" && (
        <button
          onClick={() => act("approve")}
          disabled={disabled}
          className="flex items-center gap-1 text-[11px] font-bold text-green-700 bg-green-50 hover:bg-green-100 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
        >
          {loading === "approve" ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Check className="w-3 h-3" />
          )}
          تأیید مجدد
        </button>
      )}
    </div>
  );
}
