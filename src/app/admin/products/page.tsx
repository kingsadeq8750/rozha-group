import { prisma } from "@/lib/prisma";
import { AdminProductsList } from "@/components/admin/AdminProductsList";
import { Package, Search } from "lucide-react";

export const instant = false;

export const metadata = { title: "مدیریت محصولات" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const filter = sp.filter || "all";

  const where: any = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { sku: { contains: q } },
      { seller: { shopName: { contains: q } } },
    ];
  }
  if (filter === "active") where.isActive = true;
  if (filter === "inactive") where.isActive = false;
  if (filter === "lowstock") where.stock = { lte: 5 };

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      seller: { select: { shopName: true } },
      category: { select: { name: true } },
    },
  });

  const filters = [
    { key: "all", label: "همه" },
    { key: "active", label: "فعال" },
    { key: "inactive", label: "غیرفعال" },
    { key: "lowstock", label: "کم‌موجودی" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">مدیریت محصولات</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {products.length.toLocaleString("fa-IR")} محصول
        </p>
      </div>

      <form className="flex gap-2 flex-wrap" action="/admin/products" method="GET">
        <div className="flex-1 relative min-w-[180px]">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="جستجو: نام، SKU، فروشگاه..."
            className="w-full bg-white border border-gray-200 rounded-xl pr-9 pl-3 py-2 text-xs outline-none focus:border-brand-400"
          />
        </div>
        <input type="hidden" name="filter" value={filter} />
        <button
          type="submit"
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
        >
          جستجو
        </button>
      </form>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {filters.map((f) => {
          const active = filter === f.key;
          const params = new URLSearchParams();
          if (q) params.set("q", q);
          params.set("filter", f.key);
          return (
            <a
              key={f.key}
              href={`/admin/products?${params.toString()}`}
              className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition ${
                active
                  ? "bg-brand-600 text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:border-brand-300"
              }`}
            >
              {f.label}
            </a>
          );
        })}
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700">محصولی یافت نشد</p>
        </div>
      ) : (
        <AdminProductsList
          products={products.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            thumbnail: p.thumbnail,
            price: p.price,
            discountPrice: p.discountPrice,
            discountPercent: p.discountPercent,
            stock: p.stock,
            isActive: p.isActive,
            seller: p.seller,
            category: p.category,
          }))}
        />
      )}
    </div>
  );
}
