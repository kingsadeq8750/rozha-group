import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard } from "@/components/product/ProductCard";
import { Search as SearchIcon } from "lucide-react";

export const instant = false;

export const metadata = { title: "جستجو" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const sort = sp.sort || "newest";

  let orderBy: any = { createdAt: "desc" };
  if (sort === "price-asc") orderBy = { price: "asc" };
  if (sort === "price-desc") orderBy = { price: "desc" };
  if (sort === "popular") orderBy = { soldCount: "desc" };
  if (sort === "rating") orderBy = { rating: "desc" };

  let products: Awaited<ReturnType<typeof prisma.product.findMany>> = [];
  let total = 0;

  if (q) {
    const where: any = {
      isActive: true,
      OR: [
        { name: { contains: q } },
        { shortDesc: { contains: q } },
        { description: { contains: q } },
        { brand: { name: { contains: q } } },
        { category: { name: { contains: q } } },
      ],
    };
    [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        take: 24,
        include: { brand: { select: { name: true } } },
      }),
      prisma.product.count({ where }),
    ]);
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-4">
        <form action="/search" method="GET" className="mb-4">
          <div className="relative">
            <SearchIcon className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="جستجوی محصول، برند، دسته‌بندی..."
              className="w-full bg-white border border-gray-200 rounded-xl pr-9 pl-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
          </div>
        </form>

        {q ? (
          <>
            <div className="mb-4">
              <h1 className="text-lg font-extrabold text-gray-800">
                نتایج جستجو برای: «{q}»
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                {total.toLocaleString("fa-IR")} محصول یافت شد
              </p>
            </div>

            {products.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
                <p className="text-sm text-gray-600 font-medium mb-1">
                  چیزی پیدا نشد
                </p>
                <p className="text-xs text-gray-400">
                  کلمه دیگری امتحان کنید یا از دسته‌بندی‌ها استفاده کنید
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
            <p className="text-sm text-gray-600 font-medium mb-1">
              عبارتی برای جستجو وارد کنید
            </p>
            <p className="text-xs text-gray-400">
              مثلاً: سرم، کرم پودر، ضدآفتاب، رژ لب
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
