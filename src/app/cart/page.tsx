import { Navbar } from "@/components/layout/Navbar";
import { CartView } from "@/components/cart/CartView";

export const instant = false;

export const metadata = { title: "سبد خرید" };

export default function CartPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-4">
        <h1 className="text-lg font-extrabold text-gray-800 mb-4">سبد خرید</h1>
        <CartView />
      </div>
    </main>
  );
}
