"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag } from "lucide-react";

const tabs = [
  { href: "/seller", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/seller/products", label: "محصولات", icon: Package },
  { href: "/seller/orders", label: "سفارش‌ها", icon: ShoppingBag },
];

export function SellerTabs() {
  const pathname = usePathname();

  return (
    <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto">
      {tabs.map((t) => {
        const Icon = t.icon;
        const active = t.exact
          ? pathname === t.href
          : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2.5 border-b-2 whitespace-nowrap transition ${
              active
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
