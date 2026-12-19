import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  shopName: z.string().min(3, "نام فروشگاه حداقل ۳ حرف").max(80),
  description: z.string().max(1000).optional().or(z.literal("")),
  nationalId: z
    .string()
    .regex(/^\d{10}$/, "کد ملی باید ۱۰ رقم باشد")
    .optional()
    .or(z.literal("")),
  bankAccount: z.string().max(50).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "اطلاعات نامعتبر" },
        { status: 400 }
      );
    }

    const existing = await prisma.seller.findUnique({
      where: { userId: session.user.id },
    });
    if (existing) {
      return NextResponse.json(
        { error: "شما قبلاً درخواست فروشندگی ثبت کرده‌اید" },
        { status: 409 }
      );
    }

    let slug = parsed.data.shopName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
    if (!slug || slug.length < 3) {
      slug = `shop-${Math.random().toString(36).slice(2, 8)}`;
    }
    let slugUnique = slug;
    let n = 1;
    while (await prisma.seller.findUnique({ where: { slug: slugUnique } })) {
      slugUnique = `${slug}-${n++}`;
    }

    const seller = await prisma.seller.create({
      data: {
        userId: session.user.id,
        shopName: parsed.data.shopName,
        slug: slugUnique,
        description: parsed.data.description || null,
        nationalId: parsed.data.nationalId || null,
        bankAccount: parsed.data.bankAccount || null,
        status: "PENDING",
      },
    });

    await prisma.notification.create({
      data: {
        userId: session.user.id,
        title: "درخواست فروشندگی ثبت شد ⏳",
        message: `درخواست فروشگاه «${seller.shopName}» ثبت شد و در صف بررسی مدیران قرار گرفت.`,
        link: "/seller",
      },
    });

    return NextResponse.json({ ok: true, seller }, { status: 201 });
  } catch (err) {
    console.error("SELLER_REGISTER_ERROR:", err);
    return NextResponse.json({ error: "خطا در سرور" }, { status: 500 });
  }
}
