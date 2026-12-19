"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { X, Loader2 } from "lucide-react";

type Props = {
  onClose: () => void;
  onCreated: (address: any) => void;
};

export function AddressModal({ onClose, onCreated }: Props) {
  const [form, setForm] = useState({
    title: "خانه",
    fullName: "",
    phone: "",
    province: "",
    city: "",
    address: "",
    postalCode: "",
  });
  const [loading, setLoading] = useState(false);

  function update(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا در ذخیره آدرس");
        return;
      }
      toast.success("آدرس اضافه شد ✅");
      onCreated(data.address);
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="font-bold text-sm text-gray-800">آدرس جدید</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100"
            aria-label="بستن"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              عنوان آدرس
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="مثلاً خانه، محل کار"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                نام گیرنده
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                placeholder="نام و نام خانوادگی"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                شماره موبایل
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="09121234567"
                dir="ltr"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400 text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">استان</label>
              <input
                type="text"
                value={form.province}
                onChange={(e) => update("province", e.target.value)}
                placeholder="تهران"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">شهر</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                placeholder="تهران"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">آدرس کامل</label>
            <textarea
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              rows={3}
              placeholder="خیابان، پلاک، واحد..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              کد پستی (اختیاری)
            </label>
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => update("postalCode", e.target.value)}
              placeholder="۱۰ رقم"
              dir="ltr"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400 text-left"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-700 text-xs font-bold py-2.5 rounded-lg hover:bg-gray-50"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              ذخیره آدرس
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
