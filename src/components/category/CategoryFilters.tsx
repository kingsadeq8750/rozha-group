"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { X } from "lucide-react";

type BrandOpt = { slug: string; name: string };

type Props = {
  brands: BrandOpt[];
  initialBrands: string[];
  initialMin: string;
  initialMax: string;
  initialInStock: boolean;
};

export function CategoryFilters({
  brands,
  initialBrands,
  initialMin,
  initialMax,
  initialInStock,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [selectedBrands, setSelectedBrands] = useState<string[]>(initialBrands);
  const [minPrice, setMinPrice] = useState(initialMin);
  const [maxPrice, setMaxPrice] = useState(initialMax);
  const [inStock, setInStock] = useState(initialInStock);

  function toggleBrand(slug: string) {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function apply() {
    const url = new URL(window.location.href);
    url.searchParams.delete("brand");
    selectedBrands.forEach((b) => url.searchParams.append("brand", b));
    if (minPrice) url.searchParams.set("minPrice", minPrice);
    else url.searchParams.delete("minPrice");
    if (maxPrice) url.searchParams.set("maxPrice", maxPrice);
    else url.searchParams.delete("maxPrice");
    if (inStock) url.searchParams.set("inStock", "1");
    else url.searchParams.delete("inStock");
    url.searchParams.delete("page");
    router.push(`${pathname}${url.search}`);
  }

  function clear() {
    setSelectedBrands([]);
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    router.push(pathname);
  }

  const hasFilter =
    selectedBrands.length > 0 || minPrice || maxPrice || inStock;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-gray-800">فیلترها</h3>
        {hasFilter && (
          <button
            onClick={clear}
            className="text-[11px] text-red-500 flex items-center gap-1 hover:underline"
          >
            <X className="w-3 h-3" />
            پاک کردن
          </button>
        )}
      </div>

      {brands.length > 0 && (
        <div>
          <h4 className="text-xs font-bold text-gray-700 mb-2">برند</h4>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {brands.map((b) => (
              <label
                key={b.slug}
                className="flex items-center gap-2 text-xs cursor-pointer hover:text-brand-600"
              >
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b.slug)}
                  onChange={() => toggleBrand(b.slug)}
                  className="accent-brand-600 w-3.5 h-3.5"
                />
                <span>{b.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div>
        <h4 className="text-xs font-bold text-gray-700 mb-2">
          محدوده قیمت (تومان)
        </h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="از"
            className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-brand-400"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="تا"
            className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-brand-400"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => setInStock(e.target.checked)}
          className="accent-brand-600 w-3.5 h-3.5"
        />
        <span>فقط کالاهای موجود</span>
      </label>

      <button
        onClick={apply}
        className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2 rounded-lg transition"
      >
        اعمال فیلترها
      </button>
    </div>
  );
}
