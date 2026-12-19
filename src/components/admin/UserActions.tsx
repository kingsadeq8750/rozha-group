"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, ShieldBan, ShieldCheck } from "lucide-react";

type Props = {
  userId: string;
  role: "ADMIN" | "SELLER" | "USER";
  isActive: boolean;
  isSelf: boolean;
};

export function UserActions({ userId, role, isActive, isSelf }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function update(data: { role?: string; isActive?: boolean }) {
    setLoading(JSON.stringify(data));
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "خطا");
        return;
      }
      toast.success("ذخیره شد ✅");
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(null);
    }
  }

  if (isSelf) {
    return (
      <span className="text-[10px] text-gray-400 italic">(حساب شما)</span>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <select
        value={role}
        onChange={(e) => update({ role: e.target.value })}
        disabled={loading !== null}
        className="text-[11px] border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-brand-400 bg-white disabled:opacity-50"
      >
        <option value="USER">کاربر</option>
        <option value="SELLER">فروشنده</option>
        <option value="ADMIN">مدیر</option>
      </select>
      <button
        onClick={() => update({ isActive: !isActive })}
        disabled={loading !== null}
        className={`p-1.5 rounded-lg transition disabled:opacity-40 ${
          isActive
            ? "text-red-600 bg-red-50 hover:bg-red-100"
            : "text-green-600 bg-green-50 hover:bg-green-100"
        }`}
        title={isActive ? "مسدود کردن" : "فعال‌سازی"}
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : isActive ? (
          <ShieldBan className="w-3.5 h-3.5" />
        ) : (
          <ShieldCheck className="w-3.5 h-3.5" />
        )}
      </button>
    </div>
  );
}
