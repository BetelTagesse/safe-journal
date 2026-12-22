// src/app/recipes/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  fetchDecoyCulinaryNotes,
  CulinaryNote,
  slugifyTitle,
} from "@/lib/storage/decoyClient";
import DecoyHeader from "@/components/shell/DecoyHeader";
import DecoyFooter from "@/components/shell/DecoyFooter";

const CATEGORY_LINKS = [
  { label: "All", slug: "" },
  { label: "Stews", slug: "stews" },
  { label: "Spices", slug: "spices" },
  { label: "Fasting / Tsom", slug: "fasting-tsom" },
  { label: "Breads", slug: "breads" },
];

export default function RecipesIndexPage() {
  const [notes, setNotes] = useState<CulinaryNote[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDecoyCulinaryNotes("All", query)
      .then((res) => {
        if (active) setNotes(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      <div>
        <DecoyHeader isStandalonePage />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 pb-5">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                Complete Recipe Index
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Browse all documented Ethiopian stews, spices, fasting dishes,
                and breads.
              </p>
            </div>

            <input
              type="text"
              value={query}
              onChange={(e) => {
                setIsLoading(true);
                setQuery(e.target.value);
              }}
              placeholder="Filter recipes..."
              autoComplete="off"
              className="w-full sm:w-64 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-800 focus:outline-none"
            />
          </div>

          {/* 1. Category Filter Pills */}
          <nav className="flex flex-wrap gap-2">
            {CATEGORY_LINKS.map((cat) => (
              <Link
                key={cat.label}
                href={cat.slug ? `/categories/${cat.slug}` : "/recipes"}
                prefetch={false}
                className={`rounded-full px-3.5 py-1 text-xs font-medium border transition-colors ${
                  !cat.slug
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-700 border-stone-200 hover:border-stone-400"
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </nav>

          {/* 2. Recipe Cards Grid (Uses slugifyTitle) */}
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-64 rounded-2xl border border-stone-200 bg-white animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {notes.map((note) => (
                <Link
                  key={note.id}
                  href={`/recipes/${slugifyTitle(note.title)}`}
                  prefetch={false}
                  className="group overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                      {note.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={note.image_url}
                          alt={note.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                    </div>
                    <div className="p-4 space-y-1.5">
                      <span className="text-[11px] font-medium text-stone-400">
                        {note.category}
                      </span>
                      <h2 className="font-serif text-lg font-bold text-stone-900 group-hover:text-stone-700">
                        {note.title}
                      </h2>
                      <p className="text-xs text-stone-500 line-clamp-2">
                        {note.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-stone-100 text-xs font-semibold text-stone-800">
                    Read recipe →
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>

      <DecoyFooter />
    </div>
  );
}
