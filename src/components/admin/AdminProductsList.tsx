"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { AdminProductEditModal } from "./AdminProductEditModal";

type Product = {
  id: string;
  name: string;
  slug: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  discountPercent: number;
  stock: number;
  isActive: boolean;
  seller: { shopName: string };
  category: { name: string };
};

export function AdminProductsList({ products }: { products: Product[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  async function toggle(id: string, isActive: boolean) {
    setToggling(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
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
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setToggling(null);
    }
  }

  async function del(id: string) {
    if (!confirm("مطمئنید این محصول حذف شود؟")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا");
        return;
      }
      toast.success(
        data.softDeleted ? "محصول غیرفعال شد (سفارش قبلی دارد)" : "حذف شد"
      );
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <>
      <div className="space-y-2.5">
        {products.map((p) => (
          <div
            key={p.id}
            className={`bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex gap-3 ${
              !p.isActive ? "opacity-60" : ""
            }`}
          >
            <img
              src={p.thumbnail}
              alt={p.name}
              className="w-16 h-16 rounded-xl object-cover bg-gray-50 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[10px] text-gray-500">
                {p.seller.shopName} • {p.category.name}
              </div>
              <div className="text-xs font-bold text-gray-800 line-clamp-2 leading-relaxed">
                {p.name}
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[11px]">
                <span className="font-extrabold text-brand-600">
                  {(p.discountPrice ?? p.price).toLocaleString("fa-IR")} تومان
                </span>
                <span
                  className={`flex items-center gap-0.5 ${
                    p.stock <= 5 ? "text-amber-600 font-bold" : "text-gray-500"
                  }`}
                >
                  {p.stock <= 5 && <AlertTriangle className="w-3 h-3" />}
                  موجودی: {p.stock.toLocaleString("fa-IR")}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    p.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {p.isActive ? "فعال" : "غیرفعال"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <button
                  onClick={() => toggle(p.id, p.isActive)}
                  disabled={toggling === p.id}
                  className="text-[11px] font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg disabled:opacity-40 flex items-center gap-1"
                >
                  {toggling === p.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : p.isActive ? (
                    <EyeOff className="w-3 h-3" />
                  ) : (
                    <Eye className="w-3 h-3" />
                  )}
                  {p.isActive ? "غیرفعال" : "فعال"}
                </button>
                <button
                  onClick={() => setEditing(p)}
                  className="text-[11px] font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 px-2 py-1 rounded-lg flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  ویرایش
                </button>
                <button
                  onClick={() => del(p.id)}
                  disabled={deleting === p.id}
                  className="text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-lg disabled:opacity-40 flex items-center gap-1"
                >
                  {deleting === p.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3" />
                  )}
                  حذف
                </button>
                <Link
                  href={`/product/${p.slug}`}
                  target="_blank"
                  className="text-[11px] text-gray-500 hover:text-brand-600 px-2 py-1 flex items-center gap-1"
                >
                  مشاهده
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <AdminProductEditModal
          product={{
            id: editing.id,
            name: editing.name,
            price: editing.price,
            discountPrice: editing.discountPrice,
            stock: editing.stock,
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
