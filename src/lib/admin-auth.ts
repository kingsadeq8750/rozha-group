import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    return {
      error: NextResponse.json(
        { error: "ابتدا وارد شوید" },
        { status: 401 }
      ),
    };
  }
  if (session.user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { error: "دسترسی مدیر لازم است" },
        { status: 403 }
      ),
    };
  }
  return { session };
}

export async function logAdminAction(
  userId: string,
  action: string,
  details: string
) {
  try {
    await prisma.adminLog.create({ data: { userId, action, details } });
  } catch (err) {
    console.error("ADMIN_LOG_ERROR:", err);
  }
}
