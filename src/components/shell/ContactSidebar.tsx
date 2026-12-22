// src/components/shell/ContactSidebar.tsx
"use client";

import React from "react";

const KITCHEN_FAQS = [
  {
    q: "How do I submit a regional family recipe or spice ratio?",
    a: "Use the form on this page and select 'Recipe Submission'. Include your approximate measurements (in cups or tablespoons) and roasting times so our test kitchen can verify the ratios.",
  },
  {
    q: "Can I suggest substitutions for hard-to-find herbs like koseret?",
    a: "Yes! Many readers cook outside Ethiopia and ask for pantry swaps. Share what worked in your kitchen and we will add it to our Spice & Ratio Guides.",
  },
  {
    q: "How often are new fasting (Tsom) dishes added?",
    a: "We update the seasonal archive ahead of major fasting periods—including Hudade (Abiy Tsom) and Filseta—with new pulse, grain, and vegetable stews.",
  },
];

export default function ContactSidebar() {
  return (
    <aside className="lg:col-span-2 space-y-5">
      <div className="rounded-2xl border border-stone-200/90 bg-white p-6 space-y-4 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-stone-900">
          Test Kitchen Details
        </h2>
        <div className="space-y-3 text-xs text-stone-600">
          <div>
            <span className="block font-semibold text-stone-800">
              Editorial Base
            </span>
            <span>Addis Ababa, Ethiopia</span>
          </div>
          <div>
            <span className="block font-semibold text-stone-800">
              Recipe Testing Hours
            </span>
            <span>Monday – Friday, 9:00 AM – 5:00 PM EAT</span>
          </div>
          <div>
            <span className="block font-semibold text-stone-800">
              Editorial Desk
            </span>
            <span>notes@addiskitchen.example</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200/90 bg-white p-6 space-y-4 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-stone-900">
          Common Questions
        </h2>
        <div className="divide-y divide-stone-100">
          {KITCHEN_FAQS.map((item, idx) => (
            <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
              <h3 className="text-xs font-semibold text-stone-800">{item.q}</h3>
              <p className="text-xs text-stone-500 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
