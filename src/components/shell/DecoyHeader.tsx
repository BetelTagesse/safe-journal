// src/components/shell/DecoyHeader.tsx
"use client";

import React from "react";

export type DecoyTab = "RECIPES" | "GUIDES" | "LIST";

interface DecoyHeaderProps {
  activeTab: DecoyTab;
  activeCategory: string;
  categories: string[];
  searchInput: string;
  hasSelectedNote: boolean;
  onSearchChange: (val: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onSelectCategory: (cat: string) => void;
  onSelectTab: (tab: DecoyTab) => void;
  onResetHome: () => void;
}

export default function DecoyHeader({
  activeTab,
  activeCategory,
  categories,
  searchInput,
  hasSelectedNote,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
  onSelectTab,
  onResetHome,
}: DecoyHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-4 sm:px-6 py-3.5">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand Title */}
        <button type="button" onClick={onResetHome} className="text-left">
          <h1 className="text-lg font-bold tracking-tight text-stone-900 leading-none">
            Addis Kitchen
          </h1>
          <span className="text-[11px] text-stone-500">
            Culinary Spice Notes
          </span>
        </button>

        {/* Pill Search Input */}
        <form
          onSubmit={onSearchSubmit}
          className="order-3 sm:order-2 w-full sm:w-72 md:w-80"
        >
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-stone-400 text-xs">
              🔍
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="w-full rounded-full border border-stone-200 bg-stone-100/80 pl-9 pr-4 py-1.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Desktop Category Pills & Secondary Page Icons */}
        <div className="order-2 sm:order-3 flex items-center gap-2">
          <nav className="hidden lg:flex items-center gap-1.5">
            {categories
              .filter((c) => c !== "All")
              .map((category) => {
                const isActive =
                  activeTab === "RECIPES" && activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      onSelectCategory(isActive ? "All" : category)
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                      isActive
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-white text-stone-700 border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
          </nav>

          <div className="hidden sm:flex items-center gap-1.5 pl-1">
            <button
              type="button"
              title="Spice & Ratio Guides"
              onClick={() => onSelectTab("GUIDES")}
              className={`p-2 rounded-full border text-xs transition-colors ${
                activeTab === "GUIDES"
                  ? "bg-amber-50 border-amber-400 text-amber-800"
                  : "border-stone-200 text-stone-600 hover:bg-stone-100"
              }`}
            >
              📖
            </button>
            <button
              type="button"
              title="Market Checklist"
              onClick={() => onSelectTab("LIST")}
              className={`p-2 rounded-full border text-xs transition-colors ${
                activeTab === "LIST"
                  ? "bg-amber-50 border-amber-400 text-amber-800"
                  : "border-stone-200 text-stone-600 hover:bg-stone-100"
              }`}
            >
              👤
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Category Pills */}
      {activeTab === "RECIPES" && !hasSelectedNote && (
        <div className="lg:hidden max-w-5xl mx-auto flex gap-1.5 overflow-x-auto pt-3 pb-0.5">
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  isActive
                    ? "bg-amber-600 text-white border-amber-600"
                    : "bg-white text-stone-700 border-stone-200"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
