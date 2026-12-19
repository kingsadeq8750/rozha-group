"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Users,
  Package,
  ShoppingBag,
  Tags,
  Award,
  Ticket,
  Wallet,
  FileText,
} from "lucide-react";

const tabs = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/admin/sellers", label: "فروشندگان", icon: Store },
  { href: "/admin/users", label: "کاربران", icon: Users },
  { href: "/admin/products", label: "محصولات", icon: Package },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingBag },
  { href: "/admin/categories", label: "دسته‌بندی", icon: Tags },
  { href: "/admin/brands", label: "برندها", icon: Award },
  { href: "/admin/coupons", label: "کوپن‌ها", icon: Ticket },
  { href: "/admin/finance", label: "مالی", icon: Wallet },
  { href: "/admin/logs", label: "لاگ‌ها", icon: FileText },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav className="bg-white rounded-2xl border border-gray-100 p-1.5 mb-4 overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = t.exact
            ? pathname === t.href
            : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl whitespace-nowrap transition ${
                active
                  ? "bg-brand-600 text-white"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
