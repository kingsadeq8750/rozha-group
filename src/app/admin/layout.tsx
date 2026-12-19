import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { AdminTabs } from "@/components/admin/AdminTabs";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-400" />
            <span className="font-bold text-sm">مدیریت روژا گروپ</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-400 hidden sm:inline">
              {session.user.email}
            </span>
            <Link
              href="/"
              className="text-xs text-gray-300 hover:text-white flex items-center gap-1"
            >
              فروشگاه
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>
      <div className="max-w-7xl mx-auto p-4">
        <AdminTabs />
        <main>{children}</main>
      </div>
    </div>
  );
}
