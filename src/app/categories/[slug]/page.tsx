// src/app/categories/[slug]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  fetchDecoyCulinaryNotes,
  CulinaryNote,
  slugifyTitle,
} from "@/lib/storage/decoyClient";
import DecoyHeader from "@/components/shell/DecoyHeader";
import DecoyFooter from "@/components/shell/DecoyFooter";

const SLUG_TO_CATEGORY: Record<string, string> = {
  stews: "Stews",
  spices: "Spices",
  "fasting-tsom": "Fasting / Tsom",
  breads: "Breads",
};

export default function CategoryRoutePage() {
  const params = useParams<{ slug: string }>();
  const slug = (params.slug || "").toLowerCase();
  const categoryName = SLUG_TO_CATEGORY[slug] || "All";

  const [notes, setNotes] = useState<CulinaryNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDecoyCulinaryNotes(categoryName)
      .then((res) => {
        if (active) setNotes(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [categoryName]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      <div>
        <DecoyHeader isStandalonePage />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 pb-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Category Archive
              </span>
              <h1 className="font-serif text-3xl font-bold text-stone-900 mt-0.5">
                {categoryName}
              </h1>
            </div>
            <Link
              href="/recipes"
              prefetch={false}
              className="rounded-full border border-stone-300 bg-white px-4 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
            >
              ← All Categories
            </Link>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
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
