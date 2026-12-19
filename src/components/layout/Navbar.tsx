"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  ShoppingBag,
  Heart,
  Search,
  LogOut,
  ShieldCheck,
  Store,
  UserCircle,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";

export function Navbar() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { count, isHydrated } = useCart();
  const [q, setQ] = useState("");
  const role = session?.user?.role;

  const roleLabel =
    role === "ADMIN" ? "مدیر" : role === "SELLER" ? "فروشنده" : "کاربر";

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="bg-white/95 backdrop-blur border-b border-brand-100 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-2xl">🌸</span>
          <div className="hidden sm:block">
            <h1 className="font-extrabold text-brand-600 text-base leading-none">
              روژا گروپ
            </h1>
            <span className="text-[9px] text-gray-400">آرایشی و بهداشتی</span>
          </div>
        </Link>

        <form onSubmit={submitSearch} className="flex-1 relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جستجوی محصول، برند..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl pr-9 pl-3 py-2 text-xs sm:text-sm focus:bg-white focus:border-brand-400 outline-none transition"
          />
        </form>

        <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href="/wishlist"
            className="p-2 rounded-xl text-gray-500 hover:bg-brand-50 hover:text-brand-600 transition"
            aria-label="علاقه‌مندی‌ها"
          >
            <Heart className="w-5 h-5" />
          </Link>

          <Link
            href="/cart"
            className="relative p-2 rounded-xl text-brand-600 bg-brand-50 hover:bg-brand-100 transition"
            aria-label="سبد خرید"
          >
            <ShoppingBag className="w-5 h-5" />
            {isHydrated && count > 0 && (
              <span className="absolute -top-1 -left-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>

          {status === "loading" ? (
            <div className="w-20 h-8 bg-gray-100 rounded-xl animate-pulse" />
          ) : session?.user ? (
            <div className="flex items-center gap-1.5">
              {role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="hidden sm:flex items-center gap-1 text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1.5 rounded-lg hover:bg-brand-100"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  مدیریت
                </Link>
              )}
              {role === "SELLER" && (
                <Link
                  href="/seller"
                  className="hidden sm:flex items-center gap-1 text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1.5 rounded-lg hover:bg-green-100"
                >
                  <Store className="w-3.5 h-3.5" />
                  پنل فروشنده
                </Link>
              )}
              <Link
                href="/account"
                className="flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 px-2.5 py-1.5 rounded-lg transition"
              >
                <UserCircle className="w-4 h-4 text-brand-500" />
                <span className="max-w-[70px] truncate hidden sm:inline">
                  {session.user.name}
                </span>
                <span className="text-[9px] bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded-md">
                  {roleLabel}
                </span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition"
                aria-label="خروج"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition whitespace-nowrap"
            >
              ورود
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
