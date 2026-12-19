import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import {
  Coins,
  ShoppingBag,
  Heart,
  Star,
  ArrowLeft,
  ShieldCheck,
  ChevronLeft,
} from "lucide-react";

export const instant = false;

export const metadata = { title: "حساب کاربری" };

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account");

  const user = await prisma.user
    .findUnique({
      where: { id: session.user.id },
      include: {
        _count: { select: { orders: true, wishlists: true, reviews: true } },
      },
    })
    .catch(() => null);

  const roleLabel =
    user?.role === "ADMIN" ? "مدیر" : user?.role === "SELLER" ? "فروشنده" : "کاربر";

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-gray-800">حساب کاربری</h1>
          <Link
            href="/"
            className="flex items-center gap-1 text-xs text-brand-600 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            فروشگاه
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-brand-100 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xl font-extrabold">
              {(user?.name || "U")[0]}
            </div>
            <div>
              <div className="font-bold text-gray-800">
                {user?.name || "کاربر روژا"}
              </div>
              <div className="text-xs text-gray-500" dir="ltr">
                {user?.email}
              </div>
              <span className="inline-block mt-1 text-[10px] font-bold bg-brand-50 text-brand-700 px-2 py-0.5 rounded-md">
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link href="/account/orders" className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:border-brand-300 transition">
            <ShoppingBag className="w-4 h-4 text-blue-500 mb-2" />
            <div className="text-lg font-extrabold">{user?._count.orders ?? 0}</div>
            <div className="text-[11px] text-gray-500">سفارش‌ها</div>
          </Link>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <Coins className="w-4 h-4 text-amber-500 mb-2" />
            <div className="text-lg font-extrabold">{user?.points ?? 0}</div>
            <div className="text-[11px] text-gray-500">امتیاز باشگاه</div>
          </div>
          <Link href="/wishlist" className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:border-brand-300 transition">
            <Heart className="w-4 h-4 text-pink-500 mb-2" />
            <div className="text-lg font-extrabold">{user?._count.wishlists ?? 0}</div>
            <div className="text-[11px] text-gray-500">علاقه‌مندی‌ها</div>
          </Link>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <Star className="w-4 h-4 text-yellow-500 mb-2" />
            <div className="text-lg font-extrabold">{user?._count.reviews ?? 0}</div>
            <div className="text-[11px] text-gray-500">نظرات</div>
          </div>
        </div>

        <Link
          href="/account/orders"
          className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:border-brand-300 transition"
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-500" />
            <div>
              <div className="text-sm font-bold text-gray-800">سفارش‌های من</div>
              <div className="text-[11px] text-gray-500">
                پیگیری، پرداخت مجدد و جزئیات
              </div>
            </div>
          </div>
          <ChevronLeft className="w-4 h-4 text-gray-400" />
        </Link>

        {user?.role === "ADMIN" && (
          <Link
            href="/admin"
            className="flex items-center justify-center gap-2 bg-gray-900 text-white font-bold text-sm py-3 rounded-xl hover:bg-gray-800 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            ورود به پنل مدیریت
          </Link>
        )}
      </div>
    </main>
  );
}
