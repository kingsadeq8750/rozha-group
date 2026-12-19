import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const instant = false;

export const metadata = {
  title: "ورود به حساب",
};

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-brand-50 via-white to-brand-50">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🌸</div>
          <h1 className="text-2xl font-extrabold text-brand-600">روژا گروپ</h1>
          <p className="text-xs text-gray-500 mt-1">ورود به حساب کاربری</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-brand-100 p-6">
          <Suspense fallback={<div className="h-64 flex items-center justify-center text-sm text-gray-400">در حال بارگذاری...</div>}>
            <LoginForm />
          </Suspense>

          <div className="mt-5 pt-4 border-t border-gray-100">
            <p className="text-[11px] text-gray-400 mb-2 font-medium">حساب‌های تست:</p>
            <div className="space-y-1.5 text-[11px] text-gray-600 bg-gray-50 rounded-lg p-2.5" dir="ltr">
              <div>👑 Admin: admin@rozha.ir / Admin@123456</div>
              <div>🏪 Seller: seller@rozha.ir / Seller@123456</div>
              <div>👤 User: user@rozha.ir / User@123456</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
