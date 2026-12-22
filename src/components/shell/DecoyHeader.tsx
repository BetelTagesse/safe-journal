// src/components/shell/DecoyHeader.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import MobileMenuDrawer from "./MobileMenuDrawer";

export type DecoyTab = "RECIPES" | "GUIDES" | "LIST";

interface DecoyHeaderProps {
  activeTab?: DecoyTab;
  activeCategory?: string;
  categories?: string[];
  searchInput?: string;
  hasSelectedNote?: boolean;
  isStandalonePage?: boolean;
  onSearchChange?: (val: string) => void;
  onSearchSubmit?: (e: React.FormEvent) => void;
  onSelectCategory?: (cat: string) => void;
  onSelectTab?: (tab: DecoyTab) => void;
  onResetHome?: () => void;
}

const DEFAULT_CATEGORIES = [
  "All",
  "Stews",
  "Spices",
  "Fasting / Tsom",
  "Breads",
];

function BrandMark() {
  return (
    <>
      <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:bg-amber-800 transition-colors">
        <svg xmlns="http://w3.org" viewBox="0 0 64 64" fill="none">
          <rect
            width="64"
            height="64"
            rx="16"
            fill="#FFFFFF"
            stroke="#E7E5E4"
            stroke-width="2"
          />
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
      <div>
        <h1 className="font-serif text-lg font-bold tracking-tight text-stone-900 leading-none group-hover:text-amber-900 transition-colors">
          Addis Kitchen
        </h1>
        <span className="text-[11px] font-medium text-amber-800/80 tracking-wide">
          Culinary Spice Notes
        </span>
      </div>
    </>
  );
}

export default function DecoyHeader({
  activeTab = "RECIPES",
  activeCategory = "All",
  categories = DEFAULT_CATEGORIES,
  searchInput = "",
  hasSelectedNote = false,
  isStandalonePage = false,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
  onSelectTab,
  onResetHome,
}: DecoyHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileTabSelect = (tab: DecoyTab) => {
    if (onSelectTab) {
      onSelectTab(tab);
    } else {
      window.location.assign("/");
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 py-3.5 transition-all">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {isStandalonePage ? (
          <Link
            href="/"
            prefetch={false}
            className="flex items-center gap-2.5 text-left group"
          >
            <BrandMark />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onResetHome?.();
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <BrandMark />
          </button>
        )}

        {/* Mobile Hamburger Menubar Button */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="sm:hidden  p-2 text-stone-700 hover:border-amber-400 hover:text-amber-900 transition-colors"
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>

        {/* Pill Search Input */}
        {!isStandalonePage && onSearchSubmit && onSearchChange && (
          <form
            onSubmit={onSearchSubmit}
            className="order-3 sm:order-2 w-full sm:w-64 md:w-72"
          >
            <input
              type="text"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search spices, stews..."
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="w-full rounded-full border border-stone-200/90 bg-white px-4 py-1.5 text-sm text-stone-800 placeholder:text-stone-400 shadow-2xs focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 focus:outline-none transition-all"
            />
          </form>
        )}

        {/* Desktop Links & Utility Icons */}
        <div className="hidden sm:flex order-2 sm:order-3 items-center gap-3">
          <nav className="flex items-center gap-4 text-xs font-medium text-stone-600">
            <Link
              href="/"
              prefetch={false}
              onClick={() => onResetHome?.()}
              className="hover:text-amber-900"
            >
              Recipes
            </Link>
            <Link
              href="/about"
              prefetch={false}
              className="hover:text-amber-900"
            >
              About
            </Link>
            <Link
              href="/contact"
              prefetch={false}
              className="hover:text-amber-900"
            >
              Contact
            </Link>
          </nav>

          {!isStandalonePage && onSelectTab && (
            <div className="flex items-center gap-1.5 pl-2 border-l border-stone-200">
              <button
                type="button"
                title="Spice & Ratio Guides"
                onClick={() => onSelectTab("GUIDES")}
                className={`p-2 rounded-full border text-xs transition-all ${
                  activeTab === "GUIDES"
                    ? "bg-amber-100/80 border-amber-400 text-amber-900"
                    : "bg-white border-stone-200/90 text-stone-600 hover:border-amber-300"
                }`}
              >
                📖
              </button>

              <button
                type="button"
                title="Market Checklist"
                onClick={() => onSelectTab("LIST")}
                className={`p-2 rounded-full border text-xs transition-all ${
                  activeTab === "LIST"
                    ? "bg-amber-100/80 border-amber-400 text-amber-900"
                    : "bg-white border-stone-200/90 text-stone-600 hover:border-amber-300"
                }`}
              >
                🛍️
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Category Filter Pills Row */}
      {!isStandalonePage &&
        activeTab === "RECIPES" &&
        !hasSelectedNote &&
        onSelectCategory && (
          <div className="max-w-5xl mx-auto flex gap-1.5 overflow-x-auto pt-3 pb-0.5 no-scrollbar">
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-medium border transition-all ${
                    isActive
                      ? "bg-amber-800 text-amber-50 border-amber-800 shadow-2xs"
                      : "bg-white text-stone-700 border-stone-200/90 hover:border-amber-400 hover:text-amber-900"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onSelectTab={handleMobileTabSelect}
        onResetHome={onResetHome}
      />
    </header>
  );
}
