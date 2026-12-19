"use client";

import Link from "next/link";
import { useCart } from "@/components/providers/CartProvider";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";

export function CartView() {
  const { items, updateQuantity, removeItem, subtotal, count, isHydrated, clear } =
    useCart();

  if (!isHydrated) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center text-sm text-gray-400">
        در حال بارگذاری...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center space-y-3">
        <div className="text-5xl">🛒</div>
        <p className="text-sm font-bold text-gray-700">سبد خرید شما خالی است</p>
        <p className="text-xs text-gray-500">
          محصولات مورد علاقه خود را به سبد اضافه کنید
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          شروع خرید
        </Link>
      </div>
    );
  }

  const shipping = subtotal >= 500000 ? 0 : 35000;
  const total = subtotal + shipping;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-4">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.key}
            className="bg-white rounded-2xl border border-gray-100 p-3 flex gap-3 shadow-sm"
          >
            <Link href={`/product/${item.productSlug}`} className="shrink-0">
              <img
                src={item.image}
                alt={item.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover bg-gray-50"
              />
            </Link>
            <div className="flex-1 min-w-0">
              <Link
                href={`/product/${item.productSlug}`}
                className="text-xs font-bold text-gray-800 line-clamp-2 hover:text-brand-600 leading-relaxed block"
              >
                {item.name}
              </Link>
              {item.variantName && (
                <div className="text-[11px] text-gray-500 mt-0.5">
                  تنوع: {item.variantName}
                </div>
              )}
              <div className="text-sm font-extrabold text-brand-600 mt-1.5">
                {(item.price * item.quantity).toLocaleString("fa-IR")}
                <span className="text-[10px] font-normal mr-1">تومان</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() =>
                      updateQuantity(item.key, item.quantity - 1)
                    }
                    disabled={item.quantity <= 1}
                    className="p-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.key, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.stock}
                    className="p-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  onClick={() => removeItem(item.key)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                  aria-label="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={clear}
          className="text-xs text-red-500 hover:underline"
        >
          پاک کردن کل سبد خرید
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm h-fit sticky top-20 space-y-3">
        <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
          <ShoppingBag className="w-4 h-4 text-brand-500" />
          خلاصه سفارش
        </h3>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-500">تعداد اقلام:</span>
            <span className="font-medium">
              {count.toLocaleString("fa-IR")} عدد
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">جمع کالاها:</span>
            <span className="font-medium">
              {subtotal.toLocaleString("fa-IR")} تومان
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">هزینه ارسال:</span>
            <span
              className={`font-medium ${
                shipping === 0 ? "text-green-600" : ""
              }`}
            >
              {shipping === 0
                ? "رایگان"
                : `${shipping.toLocaleString("fa-IR")} تومان`}
            </span>
          </div>
          {subtotal < 500000 && (
            <div className="bg-amber-50 text-[10px] text-amber-700 px-2 py-1.5 rounded-lg leading-relaxed">
              با {(500000 - subtotal).toLocaleString("fa-IR")} تومان خرید بیشتر،
              ارسال رایگان می‌شود
            </div>
          )}
          <div className="border-t border-gray-100 pt-2 mt-2 flex justify-between">
            <span className="font-bold text-gray-800">مبلغ قابل پرداخت:</span>
            <span className="font-extrabold text-brand-600">
              {total.toLocaleString("fa-IR")} تومان
            </span>
          </div>
        </div>

        <Link
          href="/checkout"
          className="block text-center bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold py-3 rounded-xl transition"
        >
          ادامه فرآیند خرید
        </Link>
        <p className="text-[10px] text-gray-400 text-center">
          چک‌اوت در فاز بعدی تکمیل می‌شود
        </p>
      </div>
    </div>
  );
}
