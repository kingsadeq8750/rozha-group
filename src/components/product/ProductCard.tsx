"use client";

import Link from "next/link";
import { Star, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "@/components/providers/CartProvider";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    discountPrice: number | null;
    discountPercent: number;
    thumbnail: string;
    stock: number;
    rating: number;
    ratingCount: number;
    brand?: { name: string } | null;
  };
};

export function ProductCard({ product: p }: Props) {
  const { addItem } = useCart();
  const finalPrice = p.discountPrice ?? p.price;

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (p.stock <= 0) {
      toast.error("این محصول موجود نیست");
      return;
    }
    addItem({
      productId: p.id,
      productSlug: p.slug,
      name: p.name,
      price: finalPrice,
      image: p.thumbnail,
      stock: p.stock,
    });
    toast.success("به سبد خرید اضافه شد 🛒");
  }

  return (
    <Link
      href={`/product/${p.slug}`}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md hover:border-brand-200 transition group flex flex-col"
    >
      <div className="aspect-square bg-gray-50 overflow-hidden relative">
        <img
          src={p.thumbnail}
          alt={p.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />
        {p.discountPercent > 0 && (
          <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
            {p.discountPercent}٪
          </span>
        )}
        {p.stock <= 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-xs font-bold">ناموجود</span>
          </div>
        )}
      </div>
      <div className="p-3 space-y-1.5 flex flex-col flex-1">
        <div className="text-[10px] text-gray-400">{p.brand?.name || "روژا"}</div>
        <div className="text-xs font-bold text-gray-800 line-clamp-2 leading-relaxed min-h-9">
          {p.name}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-amber-500">
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          <span>{p.rating.toFixed(1)}</span>
          <span className="text-gray-400">({p.ratingCount})</span>
        </div>
        <div className="pt-1 mt-auto flex items-center justify-between">
          <div className="text-sm font-extrabold text-brand-600">
            {finalPrice.toLocaleString("fa-IR")}
            <span className="text-[10px] font-normal mr-1">تومان</span>
          </div>
          <button
            onClick={handleQuickAdd}
            disabled={p.stock <= 0}
            className="p-1.5 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition"
            aria-label="افزودن سریع به سبد"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </Link>
  );
}
