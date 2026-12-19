import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const instant = false;

export const metadata = { title: "تکمیل خرید" };

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const [addresses, user] = await Promise.all([
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { points: true },
    }),
  ]);

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-4">
        <h1 className="text-lg font-extrabold text-gray-800 mb-4">
          تکمیل خرید
        </h1>
        <CheckoutForm
          initialAddresses={addresses.map((a) => ({
            id: a.id,
            title: a.title,
            fullName: a.fullName,
            phone: a.phone,
            province: a.province,
            city: a.city,
            address: a.address,
            postalCode: a.postalCode,
            isDefault: a.isDefault,
          }))}
          userPoints={user?.points ?? 0}
        />
      </div>
    </main>
  );
}
