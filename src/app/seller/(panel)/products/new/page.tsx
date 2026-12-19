import { prisma } from "@/lib/prisma";
import { SellerProductForm } from "@/components/seller/SellerProductForm";

export const instant = false;

export const metadata = { title: "افزودن محصول" };

function buildCategoryTree(
  all: { id: string; name: string; parentId: string | null }[]
) {
  const byParent = new Map<string | null, typeof all>();
  for (const c of all) {
    const list = byParent.get(c.parentId) || [];
    list.push(c);
    byParent.set(c.parentId, list);
  }
  const result: { id: string; name: string; parentId: string | null; depth: number }[] = [];
  function walk(parentId: string | null, depth: number) {
    const children = byParent.get(parentId) || [];
    for (const c of children) {
      result.push({ ...c, depth });
      walk(c.id, depth + 1);
    }
  }
  walk(null, 0);
  return result;
}

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-extrabold text-gray-800">افزودن محصول</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          محصول جدید را برای فروشگاه ثبت کنید
        </p>
      </div>
      <SellerProductForm
        categories={buildCategoryTree(categories)}
        brands={brands.map((b) => ({ id: b.id, name: b.name }))}
        mode="create"
      />
    </div>
  );
}
