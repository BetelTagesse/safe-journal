// src/components/shell/AboutShowcase.tsx
import React from "react";
import Link from "next/link";

const ARCHIVE_HIGHLIGHTS = [
  {
    image: "/dishes/berbere.jpg",
    tag: "Spice Craft",
    title: "Sun-Dried & Dry-Roasted Blends",
    caption:
      "Whole korarima, fenugreek, and chilies toasted to release essential oils.",
  },
  {
    image: "/dishes/shiro.jpg",
    tag: "Fasting / Tsom",
    title: "Slow-Simmered Pulse Stews",
    caption:
      "Roasted chickpea and split lentil staples built on caramelized onion bases.",
  },
  {
    image: "/dishes/enjera.jpg",
    tag: "Fermentation",
    title: "Traditional Teff & Hearth Breads",
    caption:
      "Wild-fermented teff injera, wheel-scored ambasha, and black-cumin diffo dabo.",
  },
];

const CORE_PILLARS = [
  {
    number: "01",
    title: "Measured by Hand & Patience",
    body: "Great Ethiopian cooking begins long before the pot hits the stove—from sun-drying chilies and toasting fenugreek to caramelizing red onions slowly without rushing the base.",
  },
  {
    number: "02",
    title: "Fasting & Seasonal Staples",
    body: "Over half the year features traditional vegan fasting (Tsom) days. Our archive highlights nutrient-rich pulse dishes like Shiro Wat, Yemisir Wat, and Alicha Kik alongside artisanal breads.",
  },
  {
    number: "03",
    title: "Whole-Spice Pantry Craft",
    body: "We document roasting temperatures, grinding textures, and storage habits for korarima, koseret, besobela, and mitmita so home cooks can build blends from scratch.",
  },
  {
    number: "04",
    title: "Practical Kitchen Ratios",
    body: "Every dish includes clear cup and tablespoon ratios alongside traditional notes so both beginners and experienced cooks can scale meals reliably.",
  },
];

export default function AboutShowcase() {
  return (
    <>
      {/* Visual Archive Showcase */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Inside the Kitchen Notes
          </h2>
          <span className="text-xs text-stone-500">
            From whole spices to hearth baking
          </span>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          {ARCHIVE_HIGHLIGHTS.map((item) => (
            <article
              key={item.title}
              className="group overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  {item.tag}
                </span>
                <h3 className="font-serif text-base font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {item.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Four Numbered Pillars */}
      <section className="space-y-5">
        <h2 className="font-serif text-2xl font-bold text-stone-900">
          How We Document Recipes
        </h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {CORE_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-stone-200/90 bg-white p-6 space-y-2.5 shadow-2xs hover:border-stone-300 transition-colors"
            >
              <span className="inline-block font-mono text-xs font-bold text-stone-400">
                {pillar.number}
              </span>
              <h3 className="font-serif text-lg font-bold text-stone-900">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-2xs">
        <div className="space-y-1">
          <h3 className="font-serif text-xl font-bold text-stone-900">
            Have a family spice blend or bread ratio to share?
          </h3>
          <p className="text-xs sm:text-sm text-stone-500">
            Send us your kitchen notes and we will test and feature them in our
            seasonal index.
          </p>
        </div>
        <Link
          href="/contact"
          prefetch={false}
          className="shrink-0 rounded-full bg-stone-900 hover:bg-stone-800 px-6 py-3 text-xs font-semibold text-white transition-colors shadow-2xs"
        >
          Share a Recipe →
        </Link>
      </section>
    </>
  );
}
