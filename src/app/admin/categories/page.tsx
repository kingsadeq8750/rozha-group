import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const instant = false;

export const metadata = { title: "مدیریت دسته‌بندی‌ها" };

export default async function AdminCategoriesPage() {
  const all = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  // ساخت درخت با depth
  const byParent = new Map<string | null, typeof all>();
  for (const c of all) {
    const list = byParent.get(c.parentId) || [];
    list.push(c);
    byParent.set(c.parentId, list);
  }
  const tree: any[] = [];
  function walk(parentId: string | null, depth: number) {
    (byParent.get(parentId) || []).forEach((c) => {
      tree.push({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        parentId: c.parentId,
        isActive: c.isActive,
        depth,
        _count: c._count,
      });
      walk(c.id, depth + 1);
    });
  }
  walk(null, 0);

  const allFlat = tree.map((c) => ({
    id: c.id,
    name: c.name,
    depth: c.depth,
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">
          مدیریت دسته‌بندی‌ها
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {all.length.toLocaleString("fa-IR")} دسته‌بندی (نردبانی)
        </p>
      </div>
      <CategoryManager categories={tree} allCategories={allFlat} />
    </div>
  );
}
