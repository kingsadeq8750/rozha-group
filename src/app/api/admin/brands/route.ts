import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin } from "@/lib/admin-auth";

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const { session } = guard;

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "نام معتبر نیست" }, { status: 400 });
    }

    let slug = String(body.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      if (slug.length < 3) slug = `brand-${Math.random().toString(36).slice(2, 8)}`;
    }
    let uniqueSlug = slug;
    let n = 1;
    while (await prisma.brand.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${slug}-${n++}`;
    }

    const brand = await prisma.brand.create({
      data: {
        name,
        slug: uniqueSlug,
        logo: body.logo || null,
        country: body.country || null,
        isActive: body.isActive !== false,
      },
    });

    await logAdminAction(
      session.user.id,
      "BRAND_CREATE",
      `ایجاد برند: ${brand.name}`
    );

    return NextResponse.json({ ok: true, brand }, { status: 201 });
  } catch (err) {
    console.error("ADMIN_BRAND_CREATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}
