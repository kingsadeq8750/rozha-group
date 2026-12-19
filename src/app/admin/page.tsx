import { prisma } from "@/lib/prisma";
import { Users, ShoppingBag, Store, Package } from "lucide-react";

export const instant = false;

export default async function AdminDashboardPage() {
  const [usersCount, sellersCount, productsCount, ordersCount] =
    await Promise.all([
      prisma.user.count().catch(() => 0),
      prisma.seller.count().catch(() => 0),
      prisma.product.count().catch(() => 0),
      prisma.order.count().catch(() => 0),
    ]);

  const stats = [
    { label: "کاربران", value: usersCount, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "فروشندگان", value: sellersCount, icon: Store, color: "text-purple-600 bg-purple-50" },
    { label: "محصولات", value: productsCount, icon: Package, color: "text-brand-600 bg-brand-50" },
    { label: "سفارش‌ها", value: ordersCount, icon: ShoppingBag, color: "text-green-600 bg-green-50" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">داشبورد مدیریت</h1>
        <p className="text-xs text-gray-500 mt-1">
          خلاصه وضعیت مارکت‌پلیس روژا گروپ (فاز ۲)
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-2xl font-extrabold mt-3">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 text-xs text-gray-500 leading-relaxed">
        در فازهای بعدی: مدیریت فروشندگان، محصولات، دسته‌بندی‌ها، سفارش‌ها، مالی و گزارش‌ها در همین پنل اضافه می‌شوند.
      </div>
    </div>
  );
}
