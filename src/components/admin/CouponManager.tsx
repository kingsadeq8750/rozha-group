"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2, Loader2, Eye, EyeOff, X } from "lucide-react";

type Coupon = {
  id: string;
  code: string;
  description: string | null;
  discountPercent: number | null;
  discountAmount: number | null;
  minAmount: number | null;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number;
  isActive: boolean;
  expiresAt: Date | string | null;
};

const EMPTY_FORM = {
  code: "",
  description: "",
  discountPercent: "",
  discountAmount: "",
  minAmount: "",
  maxDiscount: "",
  usageLimit: "",
  perUserLimit: "1",
  expiresAt: "",
};

export function CouponManager({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (form.code.trim().length < 3) {
      toast.error("کد کوپن معتبر نیست");
      return;
    }
    if (!form.discountPercent && !form.discountAmount) {
      toast.error("حداقل درصد یا مبلغ تخفیف را وارد کنید");
      return;
    }
    setLoading("add");
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.trim().toUpperCase(),
          description: form.description.trim() || undefined,
          discountPercent: form.discountPercent
            ? parseInt(form.discountPercent)
            : null,
          discountAmount: form.discountAmount
            ? parseInt(form.discountAmount)
            : null,
          minAmount: form.minAmount ? parseInt(form.minAmount) : null,
          maxDiscount: form.maxDiscount ? parseInt(form.maxDiscount) : null,
          usageLimit: form.usageLimit ? parseInt(form.usageLimit) : null,
          perUserLimit: parseInt(form.perUserLimit) || 1,
          expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("کوپن اضافه شد ✅");
      setForm(EMPTY_FORM);
      setShowAdd(false);
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  async function toggle(id: string, isActive: boolean) {
    setLoading(`t-${id}`);
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (!res.ok) return;
      toast.success("انجام شد");
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  async function del(id: string, code: string) {
    if (!confirm(`کوپن «${code}» حذف شود؟`)) return;
    setLoading(`d-${id}`);
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("خطا");
        return;
      }
      toast.success("حذف شد");
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3">
      <button
        onClick={() => setShowAdd((s) => !s)}
        className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5"
      >
        {showAdd ? (
          <>
            <X className="w-4 h-4" />
            بستن
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            کوپن جدید
          </>
        )}
      </button>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 shadow-sm"
        >
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <label className="block text-xs text-gray-600 mb-1">کد *</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                placeholder="ROZHA20"
                dir="ltr"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400 text-left"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-600 mb-1">
                توضیح (اختیاری)
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="تخفیف ویژه عید"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                درصد تخفیف
              </label>
              <input
                type="number"
                value={form.discountPercent}
                onChange={(e) =>
                  setForm({ ...form, discountPercent: e.target.value })
                }
                placeholder="10"
                min="1"
                max="100"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                مبلغ ثابت (تومان)
              </label>
              <input
                type="number"
                value={form.discountAmount}
                onChange={(e) =>
                  setForm({ ...form, discountAmount: e.target.value })
                }
                placeholder="50000"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                حداقل سفارش (تومان)
              </label>
              <input
                type="number"
                value={form.minAmount}
                onChange={(e) => setForm({ ...form, minAmount: e.target.value })}
                placeholder="300000"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                سقف تخفیف (تومان)
              </label>
              <input
                type="number"
                value={form.maxDiscount}
                onChange={(e) =>
                  setForm({ ...form, maxDiscount: e.target.value })
                }
                placeholder="200000"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                سقف استفاده کل
              </label>
              <input
                type="number"
                value={form.usageLimit}
                onChange={(e) =>
                  setForm({ ...form, usageLimit: e.target.value })
                }
                placeholder="1000"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                سقف هر کاربر
              </label>
              <input
                type="number"
                value={form.perUserLimit}
                onChange={(e) =>
                  setForm({ ...form, perUserLimit: e.target.value })
                }
                min="1"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-600 mb-1">
                تاریخ انقضا (اختیاری)
              </label>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) =>
                  setForm({ ...form, expiresAt: e.target.value })
                }
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading === "add"}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2 rounded-lg disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            {loading === "add" && <Loader2 className="w-3 h-3 animate-spin" />}
            ایجاد کوپن
          </button>
        </form>
      )}

      <div className="space-y-2">
        {coupons.map((c) => (
          <div
            key={c.id}
            className={`bg-white rounded-2xl border border-gray-100 p-3 shadow-sm ${
              !c.isActive ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div
                  className="text-sm font-extrabold text-brand-600"
                  dir="ltr"
                >
                  {c.code}
                </div>
                {c.description && (
                  <div className="text-[11px] text-gray-600 mt-0.5">
                    {c.description}
                  </div>
                )}
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => toggle(c.id, c.isActive)}
                  disabled={loading === `t-${c.id}`}
                  className={`p-1.5 rounded-lg ${
                    c.isActive
                      ? "text-green-600 hover:bg-green-50"
                      : "text-gray-400"
                  }`}
                >
                  {loading === `t-${c.id}` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : c.isActive ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  onClick={() => del(c.id, c.code)}
                  disabled={loading === `d-${c.id}`}
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                >
                  {loading === `d-${c.id}` ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-600">
              {c.discountPercent && (
                <span className="font-bold text-brand-600">
                  {c.discountPercent}٪ تخفیف
                </span>
              )}
              {c.discountAmount && (
                <span className="font-bold text-brand-600">
                  {c.discountAmount.toLocaleString("fa-IR")} تومان
                </span>
              )}
              {c.minAmount && (
                <span>حداقل: {c.minAmount.toLocaleString("fa-IR")}</span>
              )}
              {c.maxDiscount && (
                <span>سقف: {c.maxDiscount.toLocaleString("fa-IR")}</span>
              )}
              <span>
                استفاده: {c.usedCount.toLocaleString("fa-IR")}
                {c.usageLimit && ` / ${c.usageLimit.toLocaleString("fa-IR")}`}
              </span>
              {c.expiresAt && (
                <span>
                  انقضا:{" "}
                  {new Date(c.expiresAt).toLocaleDateString("fa-IR")}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
