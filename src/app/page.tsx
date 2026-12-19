import Link from "next/link";
import { Sparkles, ShoppingBag, ShieldCheck, Truck } from "lucide-react";

export default function HomePage() {
  const categories = [
    { name: "مراقبت از پوست", icon: "✨" },
    { name: "آرایش صورت", icon: "💄" },
    { name: "مراقبت از مو", icon: "💇‍♀️" },
    { name: "عطر و ادکلن", icon: "🌸" },
    { name: "بهداشت شخصی", icon: "🧼" },
    { name: "لوازم ناخن", icon: "💅" },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <header className="bg-white/90 backdrop-blur border-b border-brand-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🌸</span>
            <div>
              <h1 className="font-bold text-brand-600 text-lg leading-none">روژا گروپ</h1>
              <span className="text-[10px] text-gray-400">مارکت‌پلیس آرایشی و بهداشتی</span>
            </div>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/login" className="text-gray-600 hover:text-brand-600 font-medium">
              ورود / ثبت‌نام
            </Link>
            <button className="relative p-2 rounded-full bg-brand-50 text-brand-600">
              <ShoppingBag className="w-5 h-5" />
            </button>
          </nav>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 pt-8 pb-4">
        <div className="bg-gradient-to-l from-brand-600 to-brand-400 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-2 text-xs bg-white/20 w-fit px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>فروشگاه تخصصی زیبایی و سلامت</span>
          </div>
          <h2 className="text-2xl font-extrabold leading-relaxed">
            زیبایی اصیل را از روژا گروپ بخواهید
          </h2>
          <p className="text-sm text-brand-50 mt-2 leading-relaxed">
            محصولات اورجینال آرایشی، بهداشتی و مراقبت پوست از فروشندگان معتبر
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-6">
        <h3 className="font-bold text-gray-800 mb-4">دسته‌بندی‌ها</h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="bg-white rounded-xl border border-gray-100 p-3 text-center shadow-sm hover:border-brand-300 transition"
            >
              <div className="text-2xl mb-1">{cat.icon}</div>
              <div className="text-xs font-medium text-gray-700">{cat.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100">
            <Truck className="w-8 h-8 text-brand-500" />
            <div>
              <div className="font-bold text-sm">ارسال سریع</div>
              <div className="text-xs text-gray-500">به سراسر کشور</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100">
            <ShieldCheck className="w-8 h-8 text-brand-500" />
            <div>
              <div className="font-bold text-sm">ضمانت اصالت</div>
              <div className="text-xs text-gray-500">تأیید شده توسط فروشندگان</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100">
            <Sparkles className="w-8 h-8 text-brand-500" />
            <div>
              <div className="font-bold text-sm">باشگاه مشتریان</div>
              <div className="text-xs text-gray-500">امتیاز از هر خرید</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} روژا گروپ — فاز ۱ با موفقیت راه‌اندازی شد ✅
      </footer>
    </main>
  );
}
