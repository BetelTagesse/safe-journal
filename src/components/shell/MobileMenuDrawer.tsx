// src/components/shell/MobileMenuDrawer.tsx
"use client";

import React from "react";
import Link from "next/link";
import { DecoyTab } from "./DecoyHeader";

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: DecoyTab) => void;
  onResetHome?: () => void;
}

export default function MobileMenuDrawer({
  isOpen,
  onClose,
  onSelectTab,
  onResetHome,
}: MobileMenuDrawerProps) {
  if (!isOpen) return null;

  return (
    <nav className="sm:hidden mt-3 pt-3 border-t border-stone-200/80 space-y-1">
      <Link
        href="/"
        prefetch={false}
        onClick={() => {
          onClose();
          onResetHome?.();
        }}
        className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-800 hover:bg-amber-50 hover:text-amber-900"
      >
        🍲 All Recipes &amp; Stews
      </Link>

      <button
        type="button"
        onClick={() => {
          onClose();
          onSelectTab("GUIDES");
        }}
        className="w-full text-left block rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-800 hover:bg-amber-50 hover:text-amber-900"
      >
        📖 Spice &amp; Ratio Guides
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onSelectTab("LIST");
        }}
        className="w-full text-left block rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-800 hover:bg-amber-50 hover:text-amber-900"
      >
        🛍️ Market Checklist
      </button>

      <Link
        href="/about"
        prefetch={false}
        onClick={onClose}
        className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-800 hover:bg-amber-50 hover:text-amber-900"
      >
        🌿 About Addis Kitchen
      </Link>

      <Link
        href="/contact"
        prefetch={false}
        onClick={onClose}
        className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-800 hover:bg-amber-50 hover:text-amber-900"
      >
        ✉️ Contact &amp; Share a Recipe
      </Link>
    </nav>
  );
}
