// src/components/shell/DecoyMobileNav.tsx
"use client";

import React from "react";
import { DecoyTab } from "./DecoyHeader";

interface DecoyMobileNavProps {
  activeTab: DecoyTab;
  onSelectTab: (tab: DecoyTab) => void;
}

export default function DecoyMobileNav({
  activeTab,
  onSelectTab,
}: DecoyMobileNavProps) {
  return (
    <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone-200 flex justify-around py-2">
      <button
        type="button"
        onClick={() => onSelectTab("RECIPES")}
        className={`flex flex-col items-center gap-0.5 text-xs ${
          activeTab === "RECIPES"
            ? "text-amber-600 font-semibold"
            : "text-stone-400"
        }`}
      >
        <span>🏠</span>
        <span>Kitchen</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab("GUIDES")}
        className={`flex flex-col items-center gap-0.5 text-xs ${
          activeTab === "GUIDES"
            ? "text-amber-600 font-semibold"
            : "text-stone-400"
        }`}
      >
        <span>📖</span>
        <span>Spices</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab("LIST")}
        className={`flex flex-col items-center gap-0.5 text-xs ${
          activeTab === "LIST"
            ? "text-amber-600 font-semibold"
            : "text-stone-400"
        }`}
      >
        <span>👤</span>
        <span>Notes</span>
      </button>
    </nav>
  );
}
