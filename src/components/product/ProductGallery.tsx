"use client";

import { useState } from "react";

export function ProductGallery({
  images,
  alt,
  discountPercent,
}: {
  images: string[];
  alt: string;
  discountPercent: number;
}) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : ["/placeholder.png"];

  return (
    <div className="space-y-3">
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
        <img src={list[active]} alt={alt} className="w-full h-full object-cover" />
        {discountPercent > 0 && (
          <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
            {discountPercent}٪ تخفیف
          </span>
        )}
      </div>
      {list.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {list.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActive(idx)}
              className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                idx === active
                  ? "border-brand-500"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
              aria-label={`تصویر ${idx + 1}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
