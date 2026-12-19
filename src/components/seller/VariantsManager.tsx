"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Trash2, Loader2, Layers } from "lucide-react";

type Variant = {
  id: string;
  name: string;
  color: string | null;
  size: string | null;
  price: number | null;
  stock: number;
  sku: string | null;
  image: string | null;
};

type Props = {
  productId: string;
  initialVariants: Variant[];
};

export function VariantsManager({ productId, initialVariants }: Props) {
  const router = useRouter();
  const [variants, setVariants] = useState<Variant[]>(initialVariants);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const [newV, setNewV] = useState({
    name: "",
    color: "",
    size: "",
    price: "",
    stock: "0",
    sku: "",
    image: "",
  });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newV.name.trim()) {
      toast.error("نام تنوع را وارد کنید");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/seller/products/${productId}/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newV.name.trim(),
          color: newV.color.trim() || undefined,
          size: newV.size.trim() || undefined,
          price: newV.price ? parseInt(newV.price) : null,
          stock: parseInt(newV.stock) || 0,
          sku: newV.sku.trim() || undefined,
          image: newV.image.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا در افزودن تنوع");
        return;
      }
      setVariants((prev) => [...prev, data.variant]);
      setNewV({ name: "", color: "", size: "", price: "", stock: "0", sku: "", image: "" });
      setShowAdd(false);
      toast.success("تنوع اضافه شد ✅");
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("این تنوع حذف شود؟")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/seller/variants/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("خطا در حذف");
        return;
      }
      setVariants((prev) => prev.filter((v) => v.id !== id));
      toast.success("تنوع حذف شد");
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-brand-500" />
          تنوع‌های محصول ({variants.length.toLocaleString("fa-IR")})
        </h3>
        <button
          onClick={() => setShowAdd((s) => !s)}
          className="text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          تنوع جدید
        </button>
      </div>

      {variants.length === 0 && !showAdd && (
        <p className="text-xs text-gray-400 text-center py-4">
          هنوز تنوعی اضافه نکرده‌اید. می‌توانید رنگ، سایز یا مدل‌های مختلف اضافه کنید.
        </p>
      )}

      {variants.length > 0 && (
        <div className="space-y-2 mb-3">
          {variants.map((v) => (
            <div
              key={v.id}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 border border-gray-100"
            >
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-gray-800">{v.name}</div>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-0.5 text-[10px] text-gray-500">
                  {v.color && <span>رنگ: {v.color}</span>}
                  {v.size && <span>سایز: {v.size}</span>}
                  {v.price && (
                    <span className="text-brand-600 font-bold">
                      {v.price.toLocaleString("fa-IR")} تومان
                    </span>
                  )}
                  <span
                    className={
                      v.stock <= 5 ? "text-amber-600 font-bold" : ""
                    }
                  >
                    موجودی: {v.stock.toLocaleString("fa-IR")}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(v.id)}
                disabled={deleting === v.id}
                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-40"
                aria-label="حذف تنوع"
              >
                {deleting === v.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="border-t border-gray-100 pt-3 space-y-2"
        >
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newV.name}
              onChange={(e) => setNewV({ ...newV, name: e.target.value })}
              placeholder="نام تنوع * (مثلاً قرمز ۳۰ml)"
              className="col-span-2 border border-gray-200 rounded-lg px-2.5 py-2 text-xs outline-none focus:border-brand-400"
              required
            />
            <input
              type="text"
              value={newV.color}
              onChange={(e) => setNewV({ ...newV, color: e.target.value })}
              placeholder="رنگ"
              className="border border-gray-200 rounded-lg px-2.5 py-2 text-xs outline-none focus:border-brand-400"
            />
            <input
              type="text"
              value={newV.size}
              onChange={(e) => setNewV({ ...newV, size: e.target.value })}
              placeholder="سایز"
              className="border border-gray-200 rounded-lg px-2.5 py-2 text-xs outline-none focus:border-brand-400"
            />
            <input
              type="number"
              value={newV.price}
              onChange={(e) => setNewV({ ...newV, price: e.target.value })}
              placeholder="قیمت (اختیاری)"
              className="border border-gray-200 rounded-lg px-2.5 py-2 text-xs outline-none focus:border-brand-400"
            />
            <input
              type="number"
              value={newV.stock}
              onChange={(e) => setNewV({ ...newV, stock: e.target.value })}
              placeholder="موجودی"
              min="0"
              className="border border-gray-200 rounded-lg px-2.5 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="flex-1 border border-gray-200 text-gray-700 text-xs font-bold py-2 rounded-lg hover:bg-gray-50"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2 rounded-lg disabled:opacity-60 flex items-center justify-center gap-1.5"
            >
              {saving && <Loader2 className="w-3 h-3 animate-spin" />}
              افزودن
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
