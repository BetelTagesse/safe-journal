// src/components/shell/SpiceGuidesPage.tsx
"use client";

import React, { useState } from "react";

const SPICE_PROFILES = [
  {
    name: "Berbere",
    amharic: "በርበሬ",
    notes: "Earthy, warm chili heat with fenugreek, korarima, and ginger.",
    pairing: "Shiro Wat, Yemisir Wat, Key Wat, Tibs",
    storage: "Airtight glass jar in a cool, dark cupboard (up to 6 months).",
  },
  {
    name: "Mitmita",
    amharic: "ሚጥሚጣ",
    notes:
      "Sharp bird’s-eye chili kick balanced with green cardamom and cloves.",
    pairing: "Kitfo, Ful, Gomen, roasted potatoes",
    storage: "Sealed glass spice jar away from stove steam.",
  },
  {
    name: "Korarima (Ethiopian Cardamom)",
    amharic: "ኮረሪማ",
    notes:
      "Smoky, eucalyptus-citrus pod aroma essential to spiced butter and tea.",
    pairing: "Niter Kibbeh, Spiced Shai, Berbere",
    storage: "Keep pods whole until ready to crush and toast.",
  },
  {
    name: "Koseret & Besobela",
    amharic: "ኮሰረት እና በሶብላ",
    notes: "Fragrant dried herbs imparting oregano-mint and sweet basil depth.",
    pairing: "Niter Kibbeh, Shiro finishing oil",
    storage: "Dry paper bag or glass jar.",
  },
];

export default function SpiceGuidesPage() {
  const [cups, setCups] = useState<number>(1);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      <section className="space-y-1">
        <h2 className="text-xl font-semibold text-stone-900">
          Ethiopian Spice &amp; Pantry Guide
        </h2>
        <p className="text-sm text-stone-500">
          Aroma profiles, storage tips, and quick kitchen measurements.
        </p>
      </section>

      {/* Spice Cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {SPICE_PROFILES.map((spice) => (
          <div
            key={spice.name}
            className="rounded-2xl border border-stone-200 bg-white p-5 space-y-2.5 shadow-2xs"
          >
            <div className="flex items-baseline justify-between">
              <h3 className="font-semibold text-stone-900">{spice.name}</h3>
              <span className="text-xs text-amber-700 font-medium">
                {spice.amharic}
              </span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              {spice.notes}
            </p>
            <div className="pt-2 border-t border-stone-100 text-[11px] text-stone-500 space-y-1">
              <p>
                <strong className="text-stone-700">Best with:</strong>{" "}
                {spice.pairing}
              </p>
              <p>
                <strong className="text-stone-700">Storage:</strong>{" "}
                {spice.storage}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Kitchen Ratio Calculator (RAM-only) */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              Shiro &amp; Lentil Ratio Calculator
            </h3>
            <p className="text-xs text-stone-500">
              Adjust base cups to scale water and spice measurements
              automatically.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {[0.5, 1, 2, 3].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setCups(val)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  cups === val
                    ? "bg-amber-600 text-white border-amber-600"
                    : "bg-stone-50 text-stone-700 border-stone-200 hover:border-amber-500"
                }`}
              >
                {val} {val === 1 ? "Cup" : "Cups"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-1">
          <div className="rounded-xl bg-amber-50/70 border border-amber-200/60 p-3 text-center">
            <span className="block text-[11px] text-stone-500">Warm Water</span>
            <strong className="text-sm text-stone-900">{cups * 3} cups</strong>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-200/60 p-3 text-center">
            <span className="block text-[11px] text-stone-500">Berbere</span>
            <strong className="text-sm text-stone-900">{cups * 2} tbsp</strong>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-200/60 p-3 text-center">
            <span className="block text-[11px] text-stone-500">
              Minced Onions
            </span>
            <strong className="text-sm text-stone-900">
              {cups * 2} medium
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}
