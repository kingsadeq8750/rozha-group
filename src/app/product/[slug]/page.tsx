import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchasePanel } from "@/components/product/ProductPurchasePanel";
import { ProductViewTracker } from "@/components/product/ProductViewTracker";
import { ProductCard } from "@/components/product/ProductCard";
import {
  ChevronLeft,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  MessageCircle,
} from "lucide-react";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { brand: { select: { name: true } } },
  });
  if (!product) return { title: "محصول یافت نشد" };

  const desc = product.shortDesc || product.description.slice(0, 160);
  return {
    title: product.name,
    description: desc,
    openGraph: {
      title: product.name,
      description: desc,
      images: [{ url: product.thumbnail }],
      type: "website",
      locale: "fa_IR",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: { include: { parent: true } },
      seller: { select: { shopName: true, slug: true, rating: true } },
      variants: { where: { isActive: true }, orderBy: { id: "asc" } },
    },
  });

  if (!product || !product.isActive) notFound();

  const [wishlistItem, reviews, related] = await Promise.all([
    session?.user
      ? prisma.wishlist.findUnique({
          where: {
            userId_productId: {
              userId: session.user.id,
              productId: product.id,
            },
          },
        })
      : Promise.resolve(null),
    prisma.review.findMany({
      where: { productId: product.id, isApproved: true },
      include: { user: { select: { name: true, avatar: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: product.categoryId,
        NOT: { id: product.id },
      },
      take: 4,
      orderBy: [{ soldCount: "desc" }],
      include: { brand: { select: { name: true } } },
    }),
  ]);

  const images = Array.isArray(product.images)
    ? (product.images as string[])
    : [];
  const gallery = images.length ? images : [product.thumbnail];

  const specs = [
    product.brand?.name && { label: "برند", value: product.brand.name },
    product.skinType && { label: "نوع پوست", value: product.skinType },
    product.volume && { label: "حجم", value: product.volume },
    product.madeIn && { label: "کشور سازنده", value: product.madeIn },
    product.isOrganic && { label: "ارگانیک", value: "بله" },
    product.isCrueltyFree && { label: "بدون آزار حیوانات", value: "بله" },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      <ProductViewTracker productId={product.id} />

      <div className="max-w-6xl mx-auto px-4 py-4">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4 flex-wrap">
          <Link href="/" className="hover:text-brand-600">
            خانه
          </Link>
          {product.category.parent && (
            <>
              <ChevronLeft className="w-3 h-3" />
              <Link
                href={`/category/${product.category.parent.slug}`}
                className="hover:text-brand-600"
              >
                {product.category.parent.name}
              </Link>
            </>
          )}
          <ChevronLeft className="w-3 h-3" />
          <Link
            href={`/category/${product.category.slug}`}
            className="hover:text-brand-600"
          >
            {product.category.name}
          </Link>
          <ChevronLeft className="w-3 h-3" />
          <span className="text-gray-800 font-medium truncate max-w-[180px]">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ProductGallery
            images={gallery}
            alt={product.name}
            discountPercent={product.discountPercent}
          />

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
            <div>
              <div className="text-xs text-brand-600 font-bold mb-1.5">
                {product.brand?.name || "روژا"}
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-gray-800 leading-relaxed">
                {product.name}
              </h1>
              {product.shortDesc && (
                <p className="text-xs text-gray-500 mt-2">{product.shortDesc}</p>
              )}
              <div className="flex items-center gap-2 mt-3 text-xs">
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                </div>
                <span className="text-gray-400">
                  ({product.ratingCount} نظر)
                </span>
                <span className="text-gray-300">•</span>
                <span className="text-gray-500">
                  {product.soldCount} فروش موفق
                </span>
              </div>
            </div>

            <ProductPurchasePanel
              productId={product.id}
              productSlug={product.slug}
              productName={product.name}
              basePrice={product.price}
              discountPrice={product.discountPrice}
              baseStock={product.stock}
              thumbnail={product.thumbnail}
              variants={product.variants.map((v) => ({
                id: v.id,
                name: v.name,
                color: v.color,
                size: v.size,
                price: v.price,
                stock: v.stock,
                image: v.image,
              }))}
              initialWishlisted={!!wishlistItem}
            />

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100">
              <div className="text-center">
                <Truck className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                <div className="text-[10px] text-gray-600 leading-tight">
                  ارسال سریع
                </div>
              </div>
              <div className="text-center">
                <ShieldCheck className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                <div className="text-[10px] text-gray-600 leading-tight">
                  ضمانت اصالت
                </div>
              </div>
              <div className="text-center">
                <RotateCcw className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                <div className="text-[10px] text-gray-600 leading-tight">
                  ۷ روز بازگشت
                </div>
              </div>
            </div>

            {product.seller && (
              <div className="bg-gray-50 rounded-xl p-3 text-xs">
                <div className="text-gray-500 mb-1">فروشنده:</div>
                <div className="font-bold text-gray-800 flex items-center justify-between">
                  <span>{product.seller.shopName}</span>
                  <span className="text-amber-500 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {product.seller.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <h2 className="font-bold text-sm text-gray-800 mb-3">
              توضیحات محصول
            </h2>
            <p className="text-xs text-gray-600 leading-loose whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {specs.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <h2 className="font-bold text-sm text-gray-800 mb-3">مشخصات</h2>
              <div className="divide-y divide-gray-100">
                {specs.map((s) => (
                  <div
                    key={s.label}
                    className="flex justify-between py-2 text-xs"
                  >
                    <span className="text-gray-500">{s.label}</span>
                    <span className="text-gray-800 font-medium">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mt-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-sm text-gray-800">
              نظرات کاربران ({reviews.length.toLocaleString("fa-IR")})
            </h2>
            <span className="text-[10px] text-gray-400">
              فقط خریداران می‌توانند نظر دهند
            </span>
          </div>
          {reviews.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-400">
              هنوز نظری ثبت نشده است. اولین نفر باشید!
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="border-b border-gray-100 pb-3 last:border-0"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center">
                        {(r.user.name || "U")[0]}
                      </div>
                      <span className="text-xs font-bold text-gray-800">
                        {r.user.name || "کاربر روژا"}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i <= r.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {r.title && (
                    <div className="text-xs font-bold text-gray-800 mb-0.5">
                      {r.title}
                    </div>
                  )}
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {r.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mt-5">
          <h2 className="font-bold text-sm text-gray-800 mb-2 flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4 text-brand-500" />
            پرسش و پاسخ
          </h2>
          <p className="text-xs text-gray-500">
            در فازهای بعدی می‌توانید سؤال بپرسید و فروشنده پاسخ دهد.
          </p>
        </div>

        {related.length > 0 && (
          <div className="mt-6">
            <h2 className="font-bold text-sm text-gray-800 mb-3">
              محصولات مشابه
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
