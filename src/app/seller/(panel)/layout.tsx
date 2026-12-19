import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SellerTabs } from "@/components/seller/SellerTabs";
import { Clock, XCircle, Ban, ArrowRight, Store } from "lucide-react";

export const instant = false;

function PendingScreen({ shopName }: { shopName: string }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-amber-200 p-6 max-w-md w-full text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
          <Clock className="w-7 h-7" />
        </div>
        <h1 className="text-lg font-extrabold text-gray-800">
          درخواست فروشندگی در حال بررسی است
        </h1>
        <p className="text-xs text-gray-500 leading-relaxed">
          فروشگاه «{shopName}» ثبت شد و در صف بررسی مدیران روژا گروپ قرار دارد.
          معمولاً کمتر از ۲۴ ساعت زمان می‌برد.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline mt-2"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          بازگشت به فروشگاه
        </Link>
      </div>
    </div>
  );
}

function RejectedScreen({ shopName }: { shopName: string }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-red-200 p-6 max-w-md w-full text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center">
          <XCircle className="w-7 h-7" />
        </div>
        <h1 className="text-lg font-extrabold text-gray-800">
          درخواست فروشندگی رد شد
        </h1>
        <p className="text-xs text-gray-500 leading-relaxed">
          متأسفانه درخواست فروشگاه «{shopName}» تأیید نشد. برای اطلاعات بیشتر با
          پشتیبانی تماس بگیرید.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline mt-2"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          بازگشت به فروشگاه
        </Link>
      </div>
    </div>
  );
}

function SuspendedScreen({ shopName }: { shopName: string }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 max-w-md w-full text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
          <Ban className="w-7 h-7" />
        </div>
        <h1 className="text-lg font-extrabold text-gray-800">
          حساب فروشنده تعلیق شده
        </h1>
        <p className="text-xs text-gray-500 leading-relaxed">
          حساب فروشگاه «{shopName}» موقتاً تعلیق شده است. با پشتیبانی تماس بگیرید.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline mt-2"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          بازگشت به فروشگاه
        </Link>
      </div>
    </div>
  );
}

export default async function SellerPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/seller");

  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });

  if (!seller) redirect("/seller/register");

  if (seller.status === "PENDING")
    return <PendingScreen shopName={seller.shopName} />;
  if (seller.status === "REJECTED")
    return <RejectedScreen shopName={seller.shopName} />;
  if (seller.status === "SUSPENDED")
    return <SuspendedScreen shopName={seller.shopName} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/seller" className="flex items-center gap-2">
            <Store className="w-5 h-5 text-brand-600" />
            <div>
              <div className="font-extrabold text-sm text-gray-800">
                {seller.shopName}
              </div>
              <div className="text-[10px] text-gray-400">
                پنل فروشنده روژا گروپ
              </div>
            </div>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 text-xs text-brand-600 font-medium hover:underline"
          >
            فروشگاه
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <SellerTabs />
      </header>
      <main className="max-w-6xl mx-auto p-4">{children}</main>
    </div>
  );
}
