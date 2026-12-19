"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2, Loader2, Eye, EyeOff, X } from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  parentId: string | null;
  isActive: boolean;
  depth: number;
  _count: { products: number };
};

export function CategoryManager({
  categories,
  allCategories,
}: {
  categories: Category[];
  allCategories: { id: string; name: string; depth: number }[];
}) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    icon: "",
    parentId: "",
  });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("نام حداقل ۲ حرف");
      return;
    }
    setLoading("add");
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          icon: form.icon.trim(),
          parentId: form.parentId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("دسته‌بندی اضافه شد ✅");
      setForm({ name: "", icon: "", parentId: "" });
      setShowAdd(false);
      router.refresh();
    } catch {
      toast.error("خطا");
    } finally {
      setLoading(null);
    }
  }

  async function toggle(id: string, isActive: boolean) {
    setLoading(`toggle-${id}`);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (!res.ok) {
        toast.error("خطا");
        return;
      }
      toast.success(isActive ? "غیرفعال شد" : "فعال شد");
      router.refresh();
    } catch {
      toast.error("خطا");
    } finally {
      setLoading(null);
    }
  }

  async function del(id: string, name: string) {
    if (!confirm(`دسته‌بندی «${name}» حذف شود؟`)) return;
    setLoading(`del-${id}`);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("حذف شد");
      router.refresh();
    } catch {
      toast.error("خطا");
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
            دسته‌بندی جدید
          </>
        )}
      </button>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 shadow-sm"
        >
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              نام دسته‌بندی *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="مثلاً مراقبت از پوست"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              آیکون (اموجی)
            </label>
            <input
              type="text"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="مثلاً ✨"
              maxLength={4}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              دسته‌بندی والد (اختیاری)
            </label>
            <select
              value={form.parentId}
              onChange={(e) => setForm({ ...form, parentId: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
            >
              <option value="">دسته‌بندی اصلی (بدون والد)</option>
              {allCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {"— ".repeat(c.depth)}
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={loading === "add"}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2 rounded-lg disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            {loading === "add" && <Loader2 className="w-3 h-3 animate-spin" />}
            افزودن دسته‌بندی
          </button>
        </form>
      )}

      <div className="space-y-1.5">
        {categories.map((c) => (
          <div
            key={c.id}
            className={`bg-white rounded-xl border border-gray-100 p-3 flex items-center gap-2 ${
              !c.isActive ? "opacity-60" : ""
            }`}
            style={{ marginRight: `${c.depth * 12}px` }}
          >
            <div className="text-lg shrink-0">{c.icon || "🌸"}</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-gray-800 truncate">
                {c.name}
              </div>
              <div className="text-[10px] text-gray-500" dir="ltr">
                {c.slug} • {c._count.products} محصول
              </div>
            </div>
            <button
              onClick={() => toggle(c.id, c.isActive)}
              disabled={loading === `toggle-${c.id}`}
              className={`p-1.5 rounded-lg disabled:opacity-40 ${
                c.isActive
                  ? "text-green-600 hover:bg-green-50"
                  : "text-gray-400 hover:bg-gray-50"
              }`}
              title={c.isActive ? "غیرفعال کردن" : "فعال کردن"}
            >
              {loading === `toggle-${c.id}` ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : c.isActive ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={() => del(c.id, c.name)}
              disabled={loading === `del-${c.id}`}
              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-40"
              title="حذف"
            >
              {loading === `del-${c.id}` ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
