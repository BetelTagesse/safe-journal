// src/components/shell/CulinaryDetailPage.tsx
"use client";

import React, { useState } from "react";
import { CulinaryNote } from "@/lib/storage/decoyClient";

interface CulinaryDetailPageProps {
  note: CulinaryNote;
  relatedNotes: CulinaryNote[];
  onBack: () => void;
  onSelectRelated: (note: CulinaryNote) => void;
}

export default function CulinaryDetailPage({
  note,
  relatedNotes,
  onBack,
  onSelectRelated,
}: CulinaryDetailPageProps) {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const toggleIngredient = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-800"
        >
          ← Back to Kitchen Notes
        </button>
        <span className="text-xs text-stone-400">{note.category}</span>
      </div>

      {/* Hero Photo */}
      {note.image_url && (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 aspect-video shadow-2xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={note.image_url}
            alt={note.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Title & Metadata Badges */}
      <header className="space-y-3 border-b border-stone-200 pb-6">
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <span className="rounded-full bg-amber-100 text-amber-900 px-3 py-1">
            {note.category}
          </span>
          <span className="rounded-full bg-stone-200/80 text-stone-700 px-3 py-1">
            {note.prep_time}
          </span>
          <span className="rounded-full bg-stone-200/80 text-stone-700 px-3 py-1">
            Heat: {note.spice_level}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
          {note.title}
        </h1>
        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
          {note.summary}
        </p>
      </header>

      {/* Two-Column Ingredients + Preparation */}
      <div className="grid md:grid-cols-5 gap-6">
        <section className="md:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 space-y-3 h-fit">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Ingredients &amp; Ratios
          </h2>
          {note.ingredients && note.ingredients.length > 0 ? (
            <ul className="space-y-2.5">
              {note.ingredients.map((item, idx) => {
                const checked = Boolean(checkedItems[idx]);
                return (
                  <li key={idx}>
                    <label className="flex items-start gap-2.5 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleIngredient(idx)}
                        className="mt-1 rounded border-stone-300 text-amber-600 focus:ring-amber-600"
                      />
                      <span
                        className={
                          checked
                            ? "line-through text-stone-400"
                            : "text-stone-700"
                        }
                      >
                        {item}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-stone-500">
              Standard pantry ratios apply.
            </p>
          )}
        </section>

        <section className="md:col-span-3 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Preparation Method
          </h2>
          <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-5 text-sm text-stone-800 leading-7 whitespace-pre-line">
            {note.instructions}
          </div>
        </section>
      </div>

      {/* Related Notes */}
      {relatedNotes.length > 0 && (
        <section className="pt-6 border-t border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900">
            More in {note.category}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {relatedNotes.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => {
                  setCheckedItems({});
                  onSelectRelated(rel);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-left rounded-xl border border-stone-200 bg-white p-3.5 hover:border-amber-500 transition-colors flex gap-3 items-center"
              >
                {rel.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={rel.image_url}
                    alt={rel.title}
                    className="h-14 w-14 rounded-lg object-cover shrink-0"
                  />
                )}
                <div>
                  <p className="text-[11px] text-amber-700">{rel.prep_time}</p>
                  <h3 className="text-sm font-semibold text-stone-900 line-clamp-1">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-stone-500 line-clamp-1 mt-0.5">
                    {rel.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
