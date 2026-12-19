import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-brand-50">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm text-center space-y-3">
        <h1 className="text-xl font-bold text-brand-600">ورود به روژا گروپ</h1>
        <p className="text-sm text-gray-500">
          صفحه ورود در فاز ۲ تکمیل می‌شود.
        </p>
        <Link
          href="/"
          className="inline-block text-sm text-brand-600 underline"
        >
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </main>
  );
}
