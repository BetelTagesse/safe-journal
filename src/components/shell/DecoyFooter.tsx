// src/components/shell/DecoyFooter.tsx
import React from "react";
import Link from "next/link";

export default function DecoyFooter() {
  return (
    <footer className="border-t border-stone-200/80 bg-white/60 py-6 text-center text-xs text-stone-400">
      <nav className="flex justify-center items-center gap-5 mb-2 text-xs font-medium text-stone-600">
        <Link href="/recipes" prefetch={false} className="hover:text-stone-900">
          Recipes
        </Link>
        <Link href="/about" prefetch={false} className="hover:text-stone-900">
          About
        </Link>
        <Link href="/contact" prefetch={false} className="hover:text-stone-900">
          Contact
        </Link>
      </nav>
      Addis Kitchen • Culinary Spice Notes
    </footer>
  );
}
