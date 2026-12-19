"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Save, Image as ImageIcon, Tag, Package2 } from "lucide-react";

type Category = {
  id: string;
  name: string;
  parentId: string | null;
  depth: number;
};
type Brand = { id: string; name: string };

export type ProductFormData = {
  name: string;
  slug: string;
  description: string;
  shortDesc: string;
  categoryId: string;
  brandId: string;
  price: string;
  discountPrice: string;
  stock: string;
  sku: string;
  thumbnail: string;
  images: string;
  skinType: string;
  volume: string;
  madeIn: string;
  ingredients: string;
  isOrganic: boolean;
  isCrueltyFree: boolean;
  isActive: boolean;
};

type Props = {
  categories: Category[];
  brands: Brand[];
  mode: "create" | "edit";
  productId?: string;
  initialData?: Partial<ProductFormData>;
};

const EMPTY: ProductFormData = {
  name: "",
  slug: "",
  description: "",
  shortDesc: "",
  categoryId: "",
  brandId: "",
  price: "",
  discountPrice: "",
  stock: "0",
  sku: "",
  thumbnail: "",
  images: "",
  skinType: "",
  volume: "",
  madeIn: "",
  ingredients: "",
  isOrganic: false,
  isCrueltyFree: false,
  isActive: true,
};

export function SellerProductForm({
  categories,
  brands,
  mode,
  productId,
  initialData,
}: Props) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormData>({
    ...EMPTY,
    ...initialData,
  });
  const [loading, setLoading] = useState(false);

  function update<K extends keyof ProductFormData>(
    k: K,
    v: ProductFormData[K]
  ) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.name.trim() || !form.description.trim()) {
      toast.error("نام و توضیحات محصول الزامی است");
      return;
    }
    if (!form.categoryId) {
      toast.error("دسته‌بندی را انتخاب کنید");
      return;
    }
    if (!form.thumbnail.trim()) {
      toast.error("آدرس تصویر اصلی را وارد کنید");
      return;
    }
    const priceNum = parseInt(form.price) || 0;
    const stockNum = parseInt(form.stock) || 0;
    if (priceNum <= 0) {
      toast.error("قیمت باید بزرگ‌تر از صفر باشد");
      return;
    }

    const imagesList = form.images
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      description: form.description.trim(),
      shortDesc: form.shortDesc.trim() || undefined,
      categoryId: form.categoryId,
      brandId: form.brandId || undefined,
      price: priceNum,
      discountPrice: form.discountPrice
        ? parseInt(form.discountPrice) || null
        : null,
      stock: stockNum,
      sku: form.sku.trim() || undefined,
      thumbnail: form.thumbnail.trim(),
      images: imagesList,
      skinType: form.skinType.trim() || undefined,
      volume: form.volume.trim() || undefined,
      madeIn: form.madeIn.trim() || undefined,
      ingredients: form.ingredients.trim() || undefined,
      isOrganic: form.isOrganic,
      isCrueltyFree: form.isCrueltyFree,
      isActive: form.isActive,
    };

    setLoading(true);
    try {
      const url =
        mode === "create"
          ? "/api/seller/products"
          : `/api/seller/products/${productId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "خطا در ذخیره محصول");
        return;
      }
      toast.success(
        mode === "create" ? "محصول با موفقیت ایجاد شد ✅" : "محصول ویرایش شد ✅"
      );
      router.push("/seller/products");
      router.refresh();
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-brand-500" />
          اطلاعات اصلی
        </h3>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            نام محصول *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="مثلاً سرم ویتامین C اوردینری ۳۰ میلی‌لیتر"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              اسلاگ (اختیاری - انگلیسی)
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => update("slug", e.target.value)}
              placeholder="auto-generated"
              dir="ltr"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              کد SKU (اختیاری)
            </label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => update("sku", e.target.value)}
              placeholder="RZ-SER-001"
              dir="ltr"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 text-left"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            توضیح کوتاه (اختیاری)
          </label>
          <input
            type="text"
            value={form.shortDesc}
            onChange={(e) => update("shortDesc", e.target.value)}
            placeholder="مثلاً روشن‌کننده و ضدلک قوی"
            maxLength={200}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            توضیحات کامل *
          </label>
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            rows={5}
            placeholder="توضیحات کامل محصول، کاربرد، مزایا..."
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 resize-none leading-relaxed"
            required
          />
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-gray-800">دسته‌بندی و برند</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              دسته‌بندی *
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => update("categoryId", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
              required
            >
              <option value="">انتخاب کنید</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {"— ".repeat(c.depth)}
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              برند (اختیاری)
            </label>
            <select
              value={form.brandId}
              onChange={(e) => update("brandId", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
            >
              <option value="">بدون برند</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
          <Package2 className="w-4 h-4 text-brand-500" />
          قیمت و موجودی
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              قیمت اصلی (تومان) *
            </label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
              placeholder="890000"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              قیمت با تخفیف (اختیاری)
            </label>
            <input
              type="number"
              value={form.discountPrice}
              onChange={(e) => update("discountPrice", e.target.value)}
              placeholder="749000"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              موجودی (عدد) *
            </label>
            <input
              type="number"
              value={form.stock}
              onChange={(e) => update("stock", e.target.value)}
              min="0"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
              required
            />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-brand-500" />
          تصاویر محصول
        </h3>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            آدرس تصویر اصلی (Thumbnail) *
          </label>
          <input
            type="url"
            value={form.thumbnail}
            onChange={(e) => update("thumbnail", e.target.value)}
            placeholder="https://example.com/image.jpg"
            dir="ltr"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 text-left"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            تصاویر گالری (هر خط یک آدرس)
          </label>
          <textarea
            value={form.images}
            onChange={(e) => update("images", e.target.value)}
            rows={3}
            placeholder={"https://example.com/1.jpg\nhttps://example.com/2.jpg"}
            dir="ltr"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 resize-none text-left"
          />
        </div>
        {form.thumbnail && (
          <div className="pt-2">
            <div className="text-[10px] text-gray-500 mb-1.5">پیش‌نمایش:</div>
            <img
              src={form.thumbnail}
              alt="preview"
              className="w-24 h-24 rounded-xl object-cover bg-gray-50 border border-gray-100"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          </div>
        )}
      </section>

      <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-gray-800">
          ویژگی‌های آرایشی (اختیاری)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              نوع پوست
            </label>
            <input
              type="text"
              value={form.skinType}
              onChange={(e) => update("skinType", e.target.value)}
              placeholder="همه انواع پوست"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              حجم
            </label>
            <input
              type="text"
              value={form.volume}
              onChange={(e) => update("volume", e.target.value)}
              placeholder="30ml"
              dir="ltr"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              کشور سازنده
            </label>
            <input
              type="text"
              value={form.madeIn}
              onChange={(e) => update("madeIn", e.target.value)}
              placeholder="ایران"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            ترکیبات
          </label>
          <textarea
            value={form.ingredients}
            onChange={(e) => update("ingredients", e.target.value)}
            rows={2}
            placeholder="ترکیبات اصلی..."
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400 resize-none"
          />
        </div>
        <div className="flex flex-wrap gap-4 pt-1">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.isOrganic}
              onChange={(e) => update("isOrganic", e.target.checked)}
              className="accent-brand-600 w-4 h-4"
            />
            ارگانیک
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.isCrueltyFree}
              onChange={(e) => update("isCrueltyFree", e.target.checked)}
              className="accent-brand-600 w-4 h-4"
            />
            بدون آزار حیوانات
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => update("isActive", e.target.checked)}
              className="accent-brand-600 w-4 h-4"
            />
            نمایش در فروشگاه
          </label>
        </div>
      </section>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => router.push("/seller/products")}
          className="flex-1 border border-gray-200 text-gray-700 text-sm font-bold py-3 rounded-xl hover:bg-gray-50"
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-bold py-3 rounded-xl flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              در حال ذخیره...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {mode === "create" ? "ایجاد محصول" : "ذخیره تغییرات"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
