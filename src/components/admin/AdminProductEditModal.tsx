"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { X, Loader2, Save } from "lucide-react";

type Props = {
  product: {
    id: string;
    name: string;
    price: number;
    discountPrice: number | null;
    stock: number;
  };
  onClose: () => void;
};

export function AdminProductEditModal({ product, onClose }: Props) {
  const router = useRouter();
  const [price, setPrice] = useState(String(product.price));
  const [discountPrice, setDiscountPrice] = useState(
    product.discountPrice ? String(product.discountPrice) : ""
  );
  const [stock, setStock] = useState(String(product.stock));
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: parseInt(price) || 0,
          discountPrice: discountPrice ? parseInt(discountPrice) : null,
          stock: parseInt(stock) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success("ذخیره شد ✅");
      router.refresh();
      onClose();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="font-bold text-sm text-gray-800 line-clamp-1">
            ویرایش سریع: {product.name}
          </h3>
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
              قیمت اصلی (تومان)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              قیمت با تخفیف (اختیاری)
            </label>
            <input
              type="number"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">موجودی</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              min="0"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-700 text-xs font-bold py-2 rounded-lg"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <Save className="w-3.5 h-3.5" />
              ذخیره
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
