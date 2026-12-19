"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { ShoppingBag, Heart, Minus, Plus, CheckCircle2 } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";

type Variant = {
  id: string;
  name: string;
  color: string | null;
  size: string | null;
  price: number | null;
  stock: number;
  image: string | null;
};

type Props = {
  productId: string;
  productSlug: string;
  productName: string;
  basePrice: number;
  discountPrice: number | null;
  baseStock: number;
  thumbnail: string;
  variants: Variant[];
  initialWishlisted: boolean;
};

export function ProductPurchasePanel({
  productId,
  productSlug,
  productName,
  basePrice,
  discountPrice,
  baseStock,
  thumbnail,
  variants,
  initialWishlisted,
}: Props) {
  const router = useRouter();
  const { data: session } = useSession();
  const { addItem } = useCart();

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    variants.length ? variants[0].id : null
  );
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || null;
  const effectivePrice = selectedVariant?.price ?? discountPrice ?? basePrice;
  const effectiveStock = selectedVariant?.stock ?? baseStock;

  function handleAddToCart() {
    if (effectiveStock <= 0) {
      toast.error("این محصول موجود نیست");
      return;
    }
    addItem(
      {
        productId,
        productSlug,
        variantId: selectedVariant?.id,
        name: productName,
        variantName: selectedVariant?.name,
        price: effectivePrice,
        image: selectedVariant?.image || thumbnail,
        stock: effectiveStock,
      },
      quantity
    );
    toast.success("به سبد خرید اضافه شد 🛒");
  }

  async function handleToggleWishlist() {
    if (!session?.user) {
      toast.error("برای افزودن به علاقه‌مندی‌ها وارد شوید");
      router.push(
        "/login?callbackUrl=" + encodeURIComponent(`/product/${productSlug}`)
      );
      return;
    }
    setWishlistLoading(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا در ارتباط با سرور");
        return;
      }
      setWishlisted(data.added);
      toast.success(
        data.added ? "به علاقه‌مندی‌ها اضافه شد ❤️" : "از علاقه‌مندی‌ها حذف شد"
      );
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setWishlistLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {variants.length > 0 && (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">
            انتخاب تنوع
          </label>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setSelectedVariantId(v.id);
                  setQuantity(1);
                }}
                className={`px-3 py-1.5 text-xs rounded-lg border transition ${
                  v.id === selectedVariantId
                    ? "bg-brand-600 text-white border-brand-600"
                    : "bg-white border-gray-200 text-gray-700 hover:border-brand-300"
                } ${v.stock <= 0 ? "opacity-50" : ""}`}
                disabled={v.stock <= 0}
              >
                {v.name}
                {v.stock <= 0 && (
                  <span className="mr-1 text-[10px]">(ناموجود)</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs text-gray-500 mb-0.5">قیمت</div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-brand-600">
              {effectivePrice.toLocaleString("fa-IR")}
            </span>
            <span className="text-xs text-gray-500">تومان</span>
            {discountPrice &&
              discountPrice < basePrice &&
              !selectedVariant?.price && (
                <span className="text-xs text-gray-400 line-through">
                  {basePrice.toLocaleString("fa-IR")}
                </span>
              )}
          </div>
        </div>
        {effectiveStock > 0 ? (
          <span className="text-xs text-green-600 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            موجود ({effectiveStock})
          </span>
        ) : (
          <span className="text-xs text-red-500 font-medium">ناموجود</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-2.5 text-gray-600 hover:bg-gray-50 transition"
            disabled={quantity <= 1}
            aria-label="کاهش تعداد"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-10 text-center text-sm font-bold">{quantity}</span>
          <button
            onClick={() =>
              setQuantity((q) => Math.min(effectiveStock, q + 1))
            }
            className="p-2.5 text-gray-600 hover:bg-gray-50 transition"
            disabled={quantity >= effectiveStock}
            aria-label="افزایش تعداد"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={effectiveStock <= 0}
          className="flex-1 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition shadow-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          افزودن به سبد خرید
        </button>

        <button
          onClick={handleToggleWishlist}
          disabled={wishlistLoading}
          className={`p-3 rounded-xl border transition ${
            wishlisted
              ? "bg-red-50 border-red-200 text-red-500"
              : "bg-white border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-200"
          }`}
          aria-label="افزودن به علاقه‌مندی‌ها"
        >
          <Heart
            className={`w-5 h-5 ${wishlisted ? "fill-red-500" : ""}`}
          />
        </button>
      </div>
    </div>
  );
}
