// src/app/not-found.tsx
import React from "react";
import Link from "next/link";
import DecoyHeader from "@/components/shell/DecoyHeader";
import DecoyFooter from "@/components/shell/DecoyFooter";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      <DecoyHeader isStandalonePage />

      <main className="max-w-md mx-auto px-6 py-16 text-center space-y-6 my-auto">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-white border border-stone-200/90 shadow-2xs flex items-center justify-center">
          <svg
            xmlns="http://w3.org"
            viewBox="0 0 64 64"
            fill="none"
            className="h-7 w-7"
          >
            <path
              d="M16 34C16 42.8366 23.1634 50 32 50C40.8366 50 48 42.8366 48 34H16Z"
              fill="#1C1917"
            />
            <path
              d="M32 14C28 19 28 24 32 28C36 24 36 19 32 14Z"
              fill="#C2410C"
            />
          </svg>
        </div>

        <div className="space-y-2.5">
          <span className="inline-block rounded-full bg-stone-200/80 text-stone-700 px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
            404 • Recipe Not Found
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            This Page Isn&apos;t on the Menu
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            The recipe or spice note you were looking for may have been moved or
            renamed in our seasonal archive.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            prefetch={false}
            className="rounded-full bg-stone-900 hover:bg-stone-800 px-6 py-2.5 text-xs font-semibold text-white shadow-2xs transition-colors"
          >
            ← Back to Recipes
          </Link>
          <Link
            href="/about"
            prefetch={false}
            className="rounded-full border border-stone-300 bg-white hover:bg-stone-50 px-5 py-2.5 text-xs font-semibold text-stone-800 transition-colors"
          >
            About Kitchen
          </Link>
        </div>
      </main>

      <DecoyFooter />
    </div>
  );
}
