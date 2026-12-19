import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard } from "@/components/product/ProductCard";
import { CategoryFilters } from "@/components/category/CategoryFilters";
import { SortSelect } from "@/components/category/SortSelect";
import { ChevronLeft } from "lucide-react";

export const instant = false;

const PAGE_SIZE = 12;

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      parent: true,
      children: { where: { isActive: true } },
    },
  });

  if (!category) notFound();

  const brandParam = sp.brand;
  const brandSlugs = Array.isArray(brandParam)
    ? brandParam
    : brandParam
    ? [brandParam]
    : [];

  const minPriceStr = typeof sp.minPrice === "string" ? sp.minPrice : "";
  const maxPriceStr = typeof sp.maxPrice === "string" ? sp.maxPrice : "";
  const minPrice = minPriceStr ? parseInt(minPriceStr) || undefined : undefined;
  const maxPrice = maxPriceStr ? parseInt(maxPriceStr) || undefined : undefined;
  const inStock = sp.inStock === "1";
  const sort = typeof sp.sort === "string" ? sp.sort : "newest";
  const pageStr =
    typeof sp.page === "string"
      ? sp.page
      : Array.isArray(sp.page)
      ? sp.page[0]
      : "1";
  const page = Math.max(1, parseInt(pageStr || "1") || 1);

  let orderBy: any = { createdAt: "desc" };
  if (sort === "price-asc") orderBy = { price: "asc" };
  if (sort === "price-desc") orderBy = { price: "desc" };
  if (sort === "popular") orderBy = { soldCount: "desc" };
  if (sort === "rating") orderBy = { rating: "desc" };

  const catIds = [category.id, ...category.children.map((c) => c.id)];

  const where: any = {
    isActive: true,
    categoryId: { in: catIds },
  };
  if (brandSlugs.length) where.brand = { slug: { in: brandSlugs } };
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }
  if (inStock) where.stock = { gt: 0 };

  const [products, total, allBrands] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { brand: { select: { name: true } } },
    }),
    prisma.product.count({ where }),
    prisma.brand.findMany({
      where: {
        isActive: true,
        products: { some: { categoryId: { in: catIds }, isActive: true } },
      },
      select: { slug: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildQuery(overrides: Record<string, string | undefined>) {
    const u = new URLSearchParams();
    brandSlugs.forEach((b) => u.append("brand", b));
    if (minPrice !== undefined) u.set("minPrice", String(minPrice));
    if (maxPrice !== undefined) u.set("maxPrice", String(maxPrice));
    if (inStock) u.set("inStock", "1");
    if (sort !== "newest") u.set("sort", sort);
    Object.entries(overrides).forEach(([k, v]) => {
      if (v === undefined) u.delete(k);
      else u.set(k, v);
    });
    const str = u.toString();
    return str ? `?${str}` : "";
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-4">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-3 flex-wrap">
          <Link href="/" className="hover:text-brand-600">
            خانه
          </Link>
          {category.parent && (
            <>
              <ChevronLeft className="w-3 h-3" />
              <Link
                href={`/category/${category.parent.slug}`}
                className="hover:text-brand-600"
              >
                {category.parent.name}
              </Link>
            </>
          )}
          <ChevronLeft className="w-3 h-3" />
          <span className="text-gray-800 font-medium">{category.name}</span>
        </nav>

        <div className="flex items-center justify-between mb-4 gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-gray-800">
              {category.name}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              {total.toLocaleString("fa-IR")} محصول
            </p>
          </div>
          <SortSelect current={sort} />
        </div>

        {category.children.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
            {category.children.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                className="shrink-0 bg-white border border-gray-200 hover:border-brand-400 text-xs font-medium px-3 py-1.5 rounded-full transition"
              >
                {c.icon || "🌸"} {c.name}
              </Link>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-4">
          <aside className="order-2 sm:order-1">
            <CategoryFilters
              brands={allBrands}
              initialBrands={brandSlugs}
              initialMin={minPriceStr}
              initialMax={maxPriceStr}
              initialInStock={inStock}
            />
          </aside>

          <div className="order-1 sm:order-2">
            {products.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
                <p className="text-sm text-gray-600 font-medium mb-1">
                  محصولی با این فیلترها یافت نشد
                </p>
                <p className="text-xs text-gray-400">
                  فیلترها را تغییر دهید یا پاک کنید
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-6">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const p = i + 1;
                      const q = buildQuery({
                        page: p === 1 ? undefined : String(p),
                      });
                      return (
                        <Link
                          key={p}
                          href={`/category/${slug}${q}`}
                          className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition ${
                            p === page
                              ? "bg-brand-600 text-white"
                              : "bg-white border border-gray-200 text-gray-700 hover:border-brand-400"
                          }`}
                        >
                          {p.toLocaleString("fa-IR")}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
