import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  Plus,
  Edit3,
  Eye,
  EyeOff,
  Package,
  AlertTriangle,
  Star,
} from "lucide-react";

export const instant = false;

export const metadata = { title: "محصولات من" };

export default async function SellerProductsPage() {
  const session = await auth();
  const seller = await prisma.seller.findUnique({
    where: { userId: session!.user.id },
  });
  if (!seller) return null;

  const products = await prisma.product.findMany({
    where: { sellerId: seller.id },
    orderBy: { createdAt: "desc" },
    include: {
      brand: { select: { name: true } },
      category: { select: { name: true } },
      _count: { select: { variants: true } },
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-800">محصولات من</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {products.length.toLocaleString("fa-IR")} محصول ثبت شده
          </p>
        </div>
        <Link
          href="/seller/products/new"
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
        >
          <Plus className="w-4 h-4" />
          محصول جدید
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700 mb-1">
            هنوز محصولی ثبت نکرده‌اید
          </p>
          <p className="text-xs text-gray-500 mb-4">
            اولین محصول خود را اضافه کنید تا در فروشگاه نمایش داده شود
          </p>
          <Link
            href="/seller/products/new"
            className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            افزودن محصول
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {products.map((p) => {
            const finalPrice = p.discountPrice ?? p.price;
            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm"
              >
                <div className="flex gap-3">
                  <Link
                    href={`/product/${p.slug}`}
                    target="_blank"
                    className="shrink-0"
                  >
                    <img
                      src={p.thumbnail}
                      alt={p.name}
                      className="w-20 h-20 rounded-xl object-cover bg-gray-50"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] text-brand-600 font-bold">
                          {p.brand?.name || "بدون برند"} •{" "}
                          {p.category.name}
                        </div>
                        <Link
                          href={`/product/${p.slug}`}
                          target="_blank"
                          className="text-xs font-bold text-gray-800 line-clamp-2 leading-relaxed hover:text-brand-600"
                        >
                          {p.name}
                        </Link>
                      </div>
                      <span
                        className={`shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 ${
                          p.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {p.isActive ? (
                          <>
                            <Eye className="w-2.5 h-2.5" />
                            فعال
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-2.5 h-2.5" />
                            غیرفعال
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px]">
                      <span className="font-extrabold text-brand-600">
                        {finalPrice.toLocaleString("fa-IR")} تومان
                      </span>
                      {p.discountPercent > 0 && (
                        <span className="text-[10px] font-bold bg-red-100 text-red-600 px-1.5 py-0.5 rounded">
                          {p.discountPercent}٪
                        </span>
                      )}
                      <span
                        className={`flex items-center gap-0.5 ${
                          p.stock <= 5
                            ? "text-amber-600 font-bold"
                            : "text-gray-500"
                        }`}
                      >
                        {p.stock <= 5 && <AlertTriangle className="w-3 h-3" />}
                        موجودی: {p.stock.toLocaleString("fa-IR")}
                      </span>
                      {p.ratingCount > 0 && (
                        <span className="flex items-center gap-0.5 text-amber-500">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {p.rating.toFixed(1)}
                          <span className="text-gray-400">
                            ({p.ratingCount})
                          </span>
                        </span>
                      )}
                      {p._count.variants > 0 && (
                        <span className="text-[10px] text-gray-500">
                          {p._count.variants} تنوع
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <Link
                        href={`/seller/products/${p.id}/edit`}
                        className="flex items-center gap-1 text-[11px] font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 px-2.5 py-1.5 rounded-lg transition"
                      >
                        <Edit3 className="w-3 h-3" />
                        ویرایش
                      </Link>
                      <Link
                        href={`/product/${p.slug}`}
                        target="_blank"
                        className="flex items-center gap-1 text-[11px] font-medium text-gray-600 hover:text-brand-600 px-2 py-1.5"
                      >
                        <Eye className="w-3 h-3" />
                        مشاهده
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
