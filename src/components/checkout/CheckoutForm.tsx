"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  MapPin,
  Plus,
  Trash2,
  Ticket,
  Coins,
  CreditCard,
  Banknote,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { AddressModal } from "./AddressModal";

type Address = {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string | null;
  isDefault: boolean;
};

type Props = {
  initialAddresses: Address[];
  userPoints: number;
};

const POINT_VALUE_TOMAN = 1_000;
const FREE_SHIPPING_THRESHOLD = 500_000;
const SHIPPING_COST = 35_000;

export function CheckoutForm({ initialAddresses, userPoints }: Props) {
  const router = useRouter();
  const { items, subtotal, count, isHydrated } = useCart();

  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    initialAddresses.find((a) => a.isDefault)?.id ||
      initialAddresses[0]?.id ||
      null
  );
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [couponValidating, setCouponValidating] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    description?: string;
  } | null>(null);

  const [pointsToUse, setPointsToUse] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"zarinpal" | "cod">("zarinpal");
  const [customerNotes, setCustomerNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // اگر سبد خالی است بعد از hydration
  useEffect(() => {
    if (isHydrated && items.length === 0 && !submitting) {
      router.replace("/cart");
    }
  }, [isHydrated, items.length, router, submitting]);

  const discountFromCoupon = appliedCoupon?.discountAmount ?? 0;
  const maxPointsByRule = Math.floor(
    ((subtotal - discountFromCoupon) * 0.3) / POINT_VALUE_TOMAN
  );
  const maxApplicablePoints = Math.max(0, Math.min(userPoints, maxPointsByRule));
  const pointsDiscountToman = pointsToUse * POINT_VALUE_TOMAN;

  const afterDiscount = Math.max(0, subtotal - discountFromCoupon - pointsDiscountToman);
  const shippingCost =
    afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = afterDiscount + shippingCost;

  async function handleValidateCoupon() {
    if (!couponCode.trim()) return;
    setCouponValidating(true);
    try {
      const res = await fetch("/api/coupon/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "کد تخفیف نامعتبر");
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon({
        code: data.coupon.code,
        discountAmount: data.discountAmount,
        description: data.coupon.description,
      });
      toast.success("کد تخفیف اعمال شد ✅");
    } catch {
      toast.error("خطا در بررسی کوپن");
    } finally {
      setCouponValidating(false);
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponCode("");
  }

  async function handleSubmit() {
    if (!selectedAddressId) {
      toast.error("لطفاً یک آدرس انتخاب کنید");
      return;
    }
    if (items.length === 0) {
      toast.error("سبد خرید خالی است");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId || null,
            quantity: i.quantity,
          })),
          addressId: selectedAddressId,
          couponCode: appliedCoupon?.code || undefined,
          pointsToUse,
          paymentMethod,
          customerNotes: customerNotes || undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "خطا در ثبت سفارش");
        return;
      }

      if (data.redirectUrl) {
        if (data.redirectUrl.startsWith("http")) {
          toast.success("در حال انتقال به درگاه...");
          window.location.href = data.redirectUrl;
        } else {
          router.push(data.redirectUrl);
        }
      }
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    try {
      const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      if (selectedAddressId === id) {
        const next = addresses.find((a) => a.id !== id);
        setSelectedAddressId(next?.id || null);
      }
      toast.success("آدرس حذف شد");
    } catch {
      toast.error("خطا در حذف آدرس");
    }
  }

  if (!isHydrated) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center text-sm text-gray-400">
        در حال بارگذاری...
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-4">
      <div className="space-y-4">
        {/* آدرس */}
        <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-brand-500" />
              آدرس تحویل
            </h3>
            <button
              onClick={() => setShowAddressModal(true)}
              className="text-xs text-brand-600 font-medium flex items-center gap-1 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              آدرس جدید
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className="text-xs text-gray-500 py-4 text-center">
              هنوز آدرسی ثبت نکرده‌اید. یک آدرس جدید اضافه کنید.
            </div>
          ) : (
            <div className="space-y-2">
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    selectedAddressId === a.id
                      ? "border-brand-500 bg-brand-50/50"
                      : "border-gray-200 hover:border-brand-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === a.id}
                    onChange={() => setSelectedAddressId(a.id)}
                    className="mt-1 accent-brand-600"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      {a.title}
                      {a.isDefault && (
                        <span className="text-[9px] bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded">
                          پیش‌فرض
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-600 mt-0.5">
                      {a.fullName} — {a.phone}
                    </div>
                    <div className="text-[11px] text-gray-500 leading-relaxed mt-0.5">
                      {a.province}، {a.city}، {a.address}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleDeleteAddress(a.id);
                    }}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                    aria-label="حذف آدرس"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </label>
              ))}
            </div>
          )}
        </section>

        {/* سبد خلاصه */}
        <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 mb-3">
            اقلام سفارش ({count.toLocaleString("fa-IR")} عدد)
          </h3>
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {items.map((it) => (
              <div key={it.key} className="flex items-center gap-3">
                <img
                  src={it.image}
                  alt={it.name}
                  className="w-14 h-14 rounded-lg object-cover bg-gray-50 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-gray-800 line-clamp-2 leading-relaxed">
                    {it.name}
                  </div>
                  {it.variantName && (
                    <div className="text-[10px] text-gray-500">
                      تنوع: {it.variantName}
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-gray-500">
                    {it.quantity} × {it.price.toLocaleString("fa-IR")}
                  </div>
                  <div className="text-xs font-extrabold text-brand-600">
                    {(it.price * it.quantity).toLocaleString("fa-IR")} تومان
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* کوپن و امتیاز */}
        <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 mb-2">
              <Ticket className="w-4 h-4 text-brand-500" />
              کد تخفیف
            </h3>
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="font-bold text-green-700">
                    {appliedCoupon.code}
                  </span>
                  <span className="text-green-600">
                    (−{appliedCoupon.discountAmount.toLocaleString("fa-IR")} تومان)
                  </span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-[11px] text-red-500 hover:underline"
                >
                  حذف
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="کد تخفیف را وارد کنید"
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
                  dir="ltr"
                />
                <button
                  onClick={handleValidateCoupon}
                  disabled={couponValidating || !couponCode.trim()}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50 flex items-center gap-1.5"
                >
                  {couponValidating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  اعمال
                </button>
              </div>
            )}
          </div>

          {userPoints > 0 && (
            <div>
              <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 mb-2">
                <Coins className="w-4 h-4 text-amber-500" />
                استفاده از امتیاز باشگاه
              </h3>
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 space-y-2">
                <div className="text-[11px] text-amber-700">
                  موجودی شما:{" "}
                  <span className="font-bold">
                    {userPoints.toLocaleString("fa-IR")}
                  </span>{" "}
                  امتیاز (هر امتیاز = ۱٬۰۰۰ تومان)
                </div>
                <div className="text-[10px] text-amber-600">
                  حداکثر قابل استفاده: {maxApplicablePoints.toLocaleString("fa-IR")} امتیاز (۳۰٪ مبلغ سفارش)
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={maxApplicablePoints}
                    value={pointsToUse}
                    onChange={(e) => {
                      const v = Math.max(
                        0,
                        Math.min(maxApplicablePoints, parseInt(e.target.value) || 0)
                      );
                      setPointsToUse(v);
                    }}
                    className="w-24 border border-amber-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={() => setPointsToUse(maxApplicablePoints)}
                    className="text-[11px] text-amber-700 hover:underline font-medium"
                  >
                    استفاده از حداکثر
                  </button>
                  {pointsToUse > 0 && (
                    <span className="text-[11px] text-amber-800 font-bold mr-auto">
                      −{pointsDiscountToman.toLocaleString("fa-IR")} تومان
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* روش پرداخت */}
        <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 mb-3">روش پرداخت</h3>
          <div className="space-y-2">
            <label
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                paymentMethod === "zarinpal"
                  ? "border-brand-500 bg-brand-50/50"
                  : "border-gray-200 hover:border-brand-300"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "zarinpal"}
                onChange={() => setPaymentMethod("zarinpal")}
                className="accent-brand-600"
              />
              <CreditCard className="w-4 h-4 text-brand-500" />
              <div className="flex-1">
                <div className="text-xs font-bold text-gray-800">
                  پرداخت آنلاین با زرین‌پال
                </div>
                <div className="text-[10px] text-gray-500">
                  انتقال امن به درگاه بانکی
                </div>
              </div>
            </label>

            <label
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                paymentMethod === "cod"
                  ? "border-brand-500 bg-brand-50/50"
                  : "border-gray-200 hover:border-brand-300"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="accent-brand-600"
              />
              <Banknote className="w-4 h-4 text-brand-500" />
              <div className="flex-1">
                <div className="text-xs font-bold text-gray-800">
                  پرداخت در محل (COD)
                </div>
                <div className="text-[10px] text-gray-500">
                  پرداخت نقدی هنگام تحویل سفارش
                </div>
              </div>
            </label>
          </div>
        </section>

        {/* توضیحات */}
        <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h3 className="font-bold text-sm text-gray-800 mb-2">
            توضیحات سفارش (اختیاری)
          </h3>
          <textarea
            value={customerNotes}
            onChange={(e) => setCustomerNotes(e.target.value)}
            rows={3}
            placeholder="مثلاً: زنگ بزنید قبل از ارسال..."
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 resize-none"
          />
        </section>
      </div>

      {/* ستون خلاصه */}
      <aside className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm h-fit md:sticky md:top-20 space-y-3">
        <h3 className="font-bold text-sm text-gray-800">خلاصه پرداخت</h3>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-500">جمع کالاها:</span>
            <span>{subtotal.toLocaleString("fa-IR")} تومان</span>
          </div>
          {discountFromCoupon > 0 && (
            <div className="flex justify-between text-green-600">
              <span>تخفیف کوپن:</span>
              <span>−{discountFromCoupon.toLocaleString("fa-IR")} تومان</span>
            </div>
          )}
          {pointsDiscountToman > 0 && (
            <div className="flex justify-between text-amber-600">
              <span>امتیاز استفاده‌شده:</span>
              <span>−{pointsDiscountToman.toLocaleString("fa-IR")} تومان</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500">هزینه ارسال:</span>
            <span className={shippingCost === 0 ? "text-green-600 font-bold" : ""}>
              {shippingCost === 0
                ? "رایگان"
                : `${shippingCost.toLocaleString("fa-IR")} تومان`}
            </span>
          </div>
          <div className="border-t border-gray-100 pt-2 flex justify-between items-baseline">
            <span className="font-bold text-gray-800">قابل پرداخت:</span>
            <span className="font-extrabold text-brand-600 text-base">
              {total.toLocaleString("fa-IR")}
              <span className="text-[10px] font-normal mr-1">تومان</span>
            </span>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting || !selectedAddressId}
          className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              در حال انتقال...
            </>
          ) : (
            <>
              <ArrowLeft className="w-4 h-4" />
              {paymentMethod === "zarinpal" ? "پرداخت و ثبت سفارش" : "ثبت سفارش"}
            </>
          )}
        </button>

        <Link
          href="/cart"
          className="block text-center text-xs text-gray-500 hover:text-brand-600"
        >
          بازگشت به سبد خرید
        </Link>
      </aside>

      {showAddressModal && (
        <AddressModal
          onClose={() => setShowAddressModal(false)}
          onCreated={(addr) => {
            setAddresses((prev) => [addr, ...prev]);
            setSelectedAddressId(addr.id);
            setShowAddressModal(false);
          }}
        />
   )}
    </div>
  );
}
