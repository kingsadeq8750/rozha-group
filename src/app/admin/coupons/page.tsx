import { prisma } from "@/lib/prisma";
import { CouponManager } from "@/components/admin/CouponManager";

export const instant = false;
export const metadata = { title: "مدیریت کوپن‌ها" };

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">مدیریت کوپن‌ها</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {coupons.length.toLocaleString("fa-IR")} کد تخفیف
        </p>
      </div>
      <CouponManager
        coupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          description: c.description,
          discountPercent: c.discountPercent,
          discountAmount: c.discountAmount,
          minAmount: c.minAmount,
          maxDiscount: c.maxDiscount,
          usageLimit: c.usageLimit,
          usedCount: c.usedCount,
          perUserLimit: c.perUserLimit,
          isActive: c.isActive,
          expiresAt: c.expiresAt,
        }))}
      />
    </div>
  );
}
