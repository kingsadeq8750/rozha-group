import { prisma } from "@/lib/prisma";
import { BrandManager } from "@/components/admin/BrandManager";

export const instant = false;
export const metadata = { title: "مدیریت برندها" };

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">مدیریت برندها</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {brands.length.toLocaleString("fa-IR")} برند
        </p>
      </div>
      <BrandManager brands={brands as any} />
    </div>
  );
}
