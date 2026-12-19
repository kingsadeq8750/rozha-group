import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "روژا گروپ | مارکت‌پلیس آرایشی و بهداشتی",
    template: "%s | روژا گروپ",
  },
  description:
    "مارکت‌پلیس آرایشی و بهداشتی روژا گروپ - خرید آنلاین لوازم آرایشی، مراقبت از پوست، مو و عطر از بهترین فروشندگان",
};

export const viewport: Viewport = {
  themeColor: "#ec4899",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <link
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
          rel="stylesheet"
        />
      </head>
      <body>
        <Suspense fallback={null}>
          <Providers>
            {children}
            <Toaster
              position="top-center"
              toastOptions={{
                style: {
                  fontFamily: "Vazirmatn, sans-serif",
                  direction: "rtl",
                },
              }}
            />
          </Providers>
        </Suspense>
      </body>
    </html>
  );
}
