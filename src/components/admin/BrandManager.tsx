"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2, Loader2, Eye, EyeOff, X } from "lucide-react";

type Brand = {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  country: string | null;
  isActive: boolean;
  _count: { products: number };
};

export function BrandManager({ brands }: { brands: Brand[] }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", country: "", logo: "" });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("نام حداقل ۲ حرف");
      return;
    }
    setLoading("add");
    try {
      const res = await fetch("/api/admin/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          country: form.country.trim(),
          logo: form.logo.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("برند اضافه شد ✅");
      setForm({ name: "", country: "", logo: "" });
      setShowAdd(false);
      router.refresh();
    } catch {
      toast.error("خطا");
    } finally {
      setLoading(null);
    }
  }

  async function toggle(id: string, isActive: boolean) {
    setLoading(`t-${id}`);
    try {
      const res = await fetch(`/api/admin/brands/${id}`, {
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

  async function del(id: string, name: string) {
    if (!confirm(`برند «${name}» حذف شود؟`)) return;
    setLoading(`d-${id}`);
    try {
      const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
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
        type="button"
        onClick={() => setShowAdd((s) => !s)}
        className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition"
      >
        {showAdd ? (
          <>
            <X className="w-4 h-4" />
            بستن فرم
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            افزودن برند جدید
          </>
        )}
      </button>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-gray-600 mb-1">
                نام برند *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="مثلاً اوردینری"
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:border-brand-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-600 mb-1">
                کشور
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                placeholder="مثلاً کانادا"
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:border-brand-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-600 mb-1">
              آدرس لوگو (URL)
            </label>
            <input
              type="url"
              value={form.logo}
              onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))}
              placeholder="https://..."
              dir="ltr"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:border-brand-500 outline-none text-left"
            />
          </div>

          <button
            type="submit"
            disabled={loading === "add"}
            className="w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-60 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            {loading === "add" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                در حال ذخیره...
              </>
            ) : (
              "ثبت برند"
            )}
          </button>
        </form>
      )}

      {brands.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center text-xs text-gray-500">
          هنوز برندی ثبت نشده است.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden shadow-sm">
          {brands.map((b) => (
            <div
              key={b.id}
              className="p-3 flex items-center justify-between gap-3 hover:bg-gray-50/60 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center shrink-0 text-xs font-bold text-gray-500">
                  {b.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={b.logo}
                      alt={b.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    b.name.slice(0, 2)
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-gray-800 truncate">
                      {b.name}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${
                        b.isActive
                          ? "bg-green-50 text-green-600"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {b.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-2">
                    <span dir="ltr">/{b.slug}</span>
                    {b.country && <span>• {b.country}</span>}
                    <span>• {b._count.products} محصول</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggle(b.id, b.isActive)}
                  disabled={loading === `t-${b.id}`}
                  className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition disabled:opacity-50"
                  title={b.isActive ? "غیرفعال کردن" : "فعال کردن"}
                >
                  {loading === `t-${b.id}` ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : b.isActive ? (
                    <Eye className="w-4 h-4 text-green-600" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => del(b.id, b.name)}
                  disabled={loading === `d-${b.id}`}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition disabled:opacity-50"
                  title="حذف برند"
                >
                  {loading === `d-${b.id}` ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}