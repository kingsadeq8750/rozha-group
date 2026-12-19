import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UserActions } from "@/components/admin/UserActions";
import { Users, Coins, ShoppingBag, Search } from "lucide-react";

export const instant = false;

export const metadata = { title: "مدیریت کاربران" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string }>;
}) {
  const session = await auth();
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const roleFilter = sp.role || "";

  const where: any = {};
  if (roleFilter && ["ADMIN", "SELLER", "USER"].includes(roleFilter)) {
    where.role = roleFilter;
  }
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
    ];
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      _count: { select: { orders: true } },
      seller: { select: { status: true, shopName: true } },
    },
  });

  const roleLabels: Record<string, string> = {
    ADMIN: "مدیر",
    SELLER: "فروشنده",
    USER: "کاربر",
  };
  const roleColors: Record<string, string> = {
    ADMIN: "bg-red-100 text-red-700",
    SELLER: "bg-green-100 text-green-700",
    USER: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">مدیریت کاربران</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {users.length.toLocaleString("fa-IR")} کاربر
        </p>
      </div>

      <form className="flex gap-2 flex-wrap" action="/admin/users" method="GET">
        <div className="flex-1 relative min-w-[180px]">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="جستجو: نام، ایمیل، موبایل..."
            className="w-full bg-white border border-gray-200 rounded-xl pr-9 pl-3 py-2 text-xs outline-none focus:border-brand-400"
          />
        </div>
        <select
          name="role"
          defaultValue={roleFilter}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-400"
        >
          <option value="">همه نقش‌ها</option>
          <option value="USER">کاربر</option>
          <option value="SELLER">فروشنده</option>
          <option value="ADMIN">مدیر</option>
        </select>
        <button
          type="submit"
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
        >
          جستجو
        </button>
      </form>

      {users.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700">کاربری یافت نشد</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {users.map((u) => (
            <div
              key={u.id}
              className={`bg-white rounded-2xl border border-gray-100 p-3 shadow-sm ${
                !u.isActive ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-extrabold text-sm shrink-0">
                    {(u.name || "U")[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-gray-800">
                        {u.name || "بدون نام"}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          roleColors[u.role]
                        }`}
                      >
                        {roleLabels[u.role]}
                      </span>
                      {!u.isActive && (
                        <span className="text-[9px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                          مسدود
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-500" dir="ltr">
                      {u.email}
                    </div>
                    {u.phone && (
                      <div className="text-[10px] text-gray-400" dir="ltr">
                        {u.phone}
                      </div>
                    )}
                  </div>
                </div>
                <UserActions
                  userId={u.id}
                  role={u.role as any}
                  isActive={u.isActive}
                  isSelf={u.id === session?.user?.id}
                />
              </div>

              {u.seller && (
                <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-500">
                  فروشگاه: <span className="font-bold">{u.seller.shopName}</span>{" "}
                  • وضعیت:{" "}
                  <span
                    className={
                      u.seller.status === "APPROVED"
                        ? "text-green-600 font-bold"
                        : "text-amber-600 font-bold"
                    }
                  >
                    {u.seller.status}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-4 mt-2 pt-2 border-t border-gray-100 text-[10px] text-gray-500">
                <span className="flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3" />
                  {u._count.orders.toLocaleString("fa-IR")} سفارش
                </span>
                <span className="flex items-center gap-1">
                  <Coins className="w-3 h-3" />
                  {u.points.toLocaleString("fa-IR")} امتیاز
                </span>
                <span className="mr-auto">
                  عضویت: {new Date(u.createdAt).toLocaleDateString("fa-IR")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
