import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: "رحلاتي — منصة البرامج السياحية",
  description: "اكتشف أفضل البرامج السياحية مع شركات السياحة المصرية",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="min-h-screen bg-[#F0F4FA] font-[var(--font-cairo)]">
        {children}
      </body>
    </html>
  );
}
