// src/app/about/page.tsx
import React from "react";
import DecoyHeader from "@/components/shell/DecoyHeader";
import AboutShowcase from "@/components/shell/AboutShowcase";
import DecoyFooter from "@/components/shell/DecoyFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      <div>
        <DecoyHeader isStandalonePage />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12">
          {/* Split Editorial Hero Section */}
          <section className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center border-b border-stone-200/80 pb-12">
            <div className="lg:col-span-6 space-y-4">
              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-stone-900 leading-[1.15]">
                Preserving Everyday Ethiopian Spice &amp; Kitchen Wisdom
              </h1>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
                Addis Kitchen is an independent culinary reference dedicated to
                documenting traditional spice roasting ratios, slow-simmered
                stews, and plant-forward fasting staples passed down across
                generations.
              </p>

              {/* Quick Archive Stats */}
              <div className="grid grid-cols-3 gap-4 pt-3 max-w-md">
                <div className="border-l-2 border-stone-900 pl-3">
                  <span className="block font-serif text-xl font-bold text-stone-900">
                    4
                  </span>
                  <span className="text-[11px] text-stone-500">
                    Core Pantry Pillars
                  </span>
                </div>
                <div className="border-l-2 border-stone-900 pl-3">
                  <span className="block font-serif text-xl font-bold text-stone-900">
                    100%
                  </span>
                  <span className="text-[11px] text-stone-500">
                    Tested Ratios
                  </span>
                </div>
                <div className="border-l-2 border-stone-900 pl-3">
                  <span className="block font-serif text-xl font-bold text-stone-900">
                    Addis
                  </span>
                  <span className="text-[11px] text-stone-500">
                    Editorial Kitchen
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-100 sm:h-[420px] w-full overflow-hidden rounded-xl bg-stone-200 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/dishes/tibs.jpg"
                  alt="Traditional slow-simmered Doro Wat"
                  className="h-full w-full object-cover hover:scale-105  duration-500"
                />
              </div>
            </div>
          </section>

          <AboutShowcase />
        </main>
      </div>

      <DecoyFooter />
    </div>
  );
}
