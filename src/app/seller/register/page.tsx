import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { SellerRegisterForm } from "@/components/seller/SellerRegisterForm";
import { ArrowRight, Store, Clock, CheckCircle2, XCircle } from "lucide-react";

export const instant = false;

export const metadata = { title: "ثبت‌نام فروشنده" };

export default async function SellerRegisterPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/seller/register");

  const existing = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-lg mx-auto p-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs text-brand-600 font-medium mb-4"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          بازگشت به فروشگاه
        </Link>

        {existing ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-brand-50 text-brand-600 flex items-center justify-center">
              <Store className="w-7 h-7" />
            </div>
            <h1 className="text-lg font-extrabold text-gray-800">
              فروشگاه «{existing.shopName}»
            </h1>

            {existing.status === "PENDING" && (
              <>
                <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-full">
                  <Clock className="w-3.5 h-3.5" />
                  در حال بررسی
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  درخواست فروشندگی شما ثبت شده و در صف بررسی مدیران است.
                  به محض تأیید، می‌توانید وارد پنل شوید.
                </p>
              </>
            )}
            {existing.status === "APPROVED" && (
              <>
                <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  تأیید شده
                </div>
                <p className="text-xs text-gray-500">
                  فروشگاه شما فعال است.
                </p>
                <Link
                  href="/seller"
                  className="inline-block bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
                >
                  ورود به پنل فروشنده
                </Link>
              </>
            )}
            {existing.status === "REJECTED" && (
              <>
                <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 text-xs font-bold px-3 py-1.5 rounded-full">
                  <XCircle className="w-3.5 h-3.5" />
                  رد شده
                </div>
                <p className="text-xs text-gray-500">
                  درخواست شما تأیید نشد. با پشتیبانی تماس بگیرید.
                </p>
              </>
            )}
            {existing.status === "SUSPENDED" && (
              <>
                <div className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-full">
                  تعلیق شده
                </div>
                <p className="text-xs text-gray-500">
                  حساب فروشگاه شما موقتاً تعلیق شده است.
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="text-center mb-5">
              <div className="text-4xl mb-2">🏪</div>
              <h1 className="text-xl font-extrabold text-gray-800">
                به فروشندگان روژا گروپ بپیوندید
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                محصولات آرایشی و بهداشتی خود را به هزاران مشتری برسانید
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <SellerRegisterForm />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded-xl p-3 border border-gray-100">
                <div className="text-lg">📈</div>
                <div className="text-[10px] text-gray-600 font-medium mt-1">
                  دسترسی به بازار بزرگ
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-100">
                <div className="text-lg">💰</div>
                <div className="text-[10px] text-gray-600 font-medium mt-1">
                  کمیسیون منصفانه
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-100">
                <div className="text-lg">🚀</div>
                <div className="text-[10px] text-gray-600 font-medium mt-1">
                  پنل مدیریت آسان
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
