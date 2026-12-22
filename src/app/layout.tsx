// src/app/layout.tsx
import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const serifFont = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Addis Kitchen — Ethiopian Cuisine",
  description: "Simple kitchen measurements and herbal infusion notes.",
  icons: {
    icon: "/logo/addis-kitchen-logo.jpg",
    apple: "/logo/addis-kitchen-logo.jpg",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sansFont.variable} ${serifFont.variable}`}>
      <body className="font-sans antialiased bg-[#FAF8F5] text-stone-900 selection:bg-amber-200/80 selection:text-amber-950">
        {children}
      </body>
    </html>
  );
}
