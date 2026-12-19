import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const addressSchema = z.object({
  title: z.string().min(1).max(50),
  fullName: z.string().min(2).max(100),
  phone: z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
  province: z.string().min(2).max(50),
  city: z.string().min(2).max(50),
  address: z.string().min(5).max(500),
  postalCode: z.string().optional().or(z.literal("")),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }
  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "اطلاعات نامعتبر" },
        { status: 400 }
      );
    }

    const count = await prisma.address.count({
      where: { userId: session.user.id },
    });

    const address = await prisma.address.create({
      data: {
        ...parsed.data,
        postalCode: parsed.data.postalCode || null,
        userId: session.user.id,
        isDefault: count === 0,
      },
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (err) {
    console.error("ADDRESS_CREATE_ERROR:", err);
    return NextResponse.json({ error: "خطا در ذخیره آدرس" }, { status: 500 });
  }
}
