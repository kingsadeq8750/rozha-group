import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard } from "@/components/product/ProductCard";
import { Sparkles, ShieldCheck, Truck } from "lucide-react";

export const instant = false;

const fallbackCategories = [
  { name: "مراقبت از پوست", slug: "skin-care", icon: "✨" },
  { name: "آرایش صورت", slug: "makeup", icon: "💄" },
  { name: "مراقبت از مو", slug: "hair-care", icon: "💇‍♀️" },
  { name: "عطر و ادکلن", slug: "perfume", icon: "🌸" },
  { name: "بهداشت شخصی", slug: "hygiene", icon: "🧼" },
  { name: "لوازم ناخن", slug: "nail", icon: "💅" },
];

export default async function HomePage() {
  let categories: { id: string; name: string; slug: string; icon: string | null }[] = [];
  let products: Awaited<ReturnType<typeof prisma.product.findMany>> = [];

  try {
    const [cats, prods] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true, parentId: null },
        orderBy: { sortOrder: "asc" },
        take: 12,
        select: { id: true, name: true, slug: true, icon: true },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 8,
        include: { brand: { select: { name: true } } },
      }),
    ]);
    categories = cats.length
      ? cats
      : fallbackCategories.map((c) => ({ ...c, id: c.slug }));
    products = prods;
  } catch {
    categories = fallbackCategories.map((c) => ({ ...c, id: c.slug }));
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <Navbar />

      <section className="max-w-6xl mx-auto px-4 pt-6 pb-4">
        <div className="bg-gradient-to-l from-brand-600 to-brand-400 rounded-2xl p-5 sm:p-7 text-white shadow-lg relative overflow-hidden">
          <div className="absolute -left-6 -top-6 text-8xl opacity-20">💄</div>
          <div className="flex items-center gap-2 text-[11px] bg-white/20 w-fit px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>مارکت‌پلیس تخصصی زیبایی و سلامت</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold leading-relaxed">
            زیبایی اصیل را از روژا گروپ بخواهید
          </h2>
          <p className="text-xs sm:text-sm text-brand-50 mt-2 leading-relaxed max-w-md">
            محصولات اورجینال آرایشی، بهداشتی و مراقبت پوست از فروشندگان معتبر سراسر کشور
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-4">
        <h3 className="font-bold text-gray-800 mb-3 text-sm sm:text-base">
          دسته‌بندی‌ها
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="bg-white rounded-xl border border-gray-100 p-3 text-center shadow-sm hover:border-brand-300 hover:shadow-md transition"
            >
              <div className="text-2xl mb-1">
                {"icon" in cat && cat.icon ? cat.icon : "🌸"}
              </div>
              <div className="text-[11px] font-medium text-gray-700 leading-tight">
                {cat.name}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-800 text-sm sm:text-base">
            پیشنهادهای ویژه روژا
          </h3>
          <Link href="/search?q=" className="text-xs text-brand-600 font-medium hover:underline">
            مشاهده همه
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center text-xs text-gray-500">
            هنوز محصولی ثبت نشده است. پس از اجرای Seed محصولات اینجا نمایش داده می‌شوند.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100">
            <Truck className="w-7 h-7 text-brand-500 shrink-0" />
            <div>
              <div className="font-bold text-xs sm:text-sm">ارسال سریع</div>
              <div className="text-[11px] text-gray-500">به سراسر کشور</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100">
            <ShieldCheck className="w-7 h-7 text-brand-500 shrink-0" />
            <div>
              <div className="font-bold text-xs sm:text-sm">ضمانت اصالت</div>
              <div className="text-[11px] text-gray-500">تأیید فروشندگان معتبر</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100">
            <Sparkles className="w-7 h-7 text-brand-500 shrink-0" />
            <div>
              <div className="font-bold text-xs sm:text-sm">باشگاه مشتریان</div>
              <div className="text-[11px] text-gray-500">امتیاز از هر خرید</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-6 text-center text-[11px] text-gray-400">
        © {new Date().getFullYear()} روژا گروپ — فاز ۳ (کاتالوگ، سبد، علاقه‌مندی، جستجو) ✅
      </footer>
    </main>
  );
}
