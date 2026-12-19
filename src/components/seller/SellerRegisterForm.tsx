"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Store, FileText, CreditCard, Loader2, Send } from "lucide-react";

export function SellerRegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    shopName: "",
    description: "",
    nationalId: "",
    bankAccount: "",
  });
  const [loading, setLoading] = useState(false);

  function update(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.shopName.trim().length < 3) {
      toast.error("نام فروشگاه حداقل ۳ حرف باشد");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/seller/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا در ثبت درخواست");
        return;
      }
      toast.success("درخواست شما ثبت شد ✅");
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1.5">
          نام فروشگاه *
        </label>
        <div className="relative">
          <Store className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={form.shopName}
            onChange={(e) => update("shopName", e.target.value)}
            placeholder="مثلاً فروشگاه زیبایی نیلوفر"
            className="w-full pr-9 pl-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-brand-500 outline-none"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1.5">
          توضیح کوتاه فروشگاه (اختیاری)
        </label>
        <div className="relative">
          <FileText className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            rows={3}
            placeholder="چه محصولاتی می‌فروشید؟ چه مزیتی دارید؟"
            className="w-full pr-9 pl-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-brand-500 outline-none resize-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5">
            کد ملی (اختیاری)
          </label>
          <input
            type="text"
            value={form.nationalId}
            onChange={(e) => update("nationalId", e.target.value)}
            placeholder="۱۰ رقم"
            dir="ltr"
            className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-brand-500 outline-none text-left"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5">
            شماره حساب/شبا (اختیاری)
          </label>
          <div className="relative">
            <CreditCard className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={form.bankAccount}
              onChange={(e) => update("bankAccount", e.target.value)}
              placeholder="IR..."
              dir="ltr"
              className="w-full pr-9 pl-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-brand-500 outline-none text-left"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            در حال ارسال...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            ارسال درخواست فروشندگی
          </>
        )}
      </button>

      <p className="text-[11px] text-gray-500 text-center leading-relaxed">
        با ارسال درخواست، موافقت می‌کنید که مدیران روژا گروپ اطلاعات شما را برای
        بررسی و تأیید فروشندگی استفاده کنند.
      </p>
    </form>
  );
}
