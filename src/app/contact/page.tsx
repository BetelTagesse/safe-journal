// src/app/contact/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import DecoyHeader from "@/components/shell/DecoyHeader";
import ContactSidebar from "@/components/shell/ContactSidebar";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [region, setRegion] = useState("");
  const [topic, setTopic] = useState("Recipe Submission");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setName("");
    setRegion("");
    setMessage("");
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      <div>
        <DecoyHeader isStandalonePage />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
          <header className="max-w-2xl space-y-2.5 border-b border-stone-200/80 pb-6">
            <span className="inline-block rounded-full bg-stone-200/80 text-stone-800 px-3 py-1 text-xs font-semibold">
              Kitchen Editorial Desk
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
              Contact &amp; Recipe Contributions
            </h1>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Have a traditional spice blend, teff fermentation tip, or regional
              stew you would like featured in the archive? Send a note to our
              Addis Ababa culinary editors.
            </p>
          </header>

          <div className="grid lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3">
              {submitted ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-2xs space-y-4">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg">
                    ✓
                  </div>
                  <h2 className="font-serif text-xl font-bold text-stone-900">
                    Thank you for sharing with Addis Kitchen
                  </h2>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    Your note has been received by our test kitchen desk. We
                    review reader recipes and measurement notes every week.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition-colors"
                    >
                      Send Another Note
                    </button>
                    <Link
                      href="/"
                      prefetch={false}
                      className="rounded-full bg-stone-900 hover:bg-stone-800 px-5 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      Back to Recipes
                    </Link>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-7 shadow-2xs space-y-5"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-stone-700">
                        Your Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Selamawit"
                        autoComplete="off"
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-800 focus:bg-white focus:outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-stone-700">
                        City or Region (Optional)
                      </label>
                      <input
                        type="text"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        placeholder="e.g., Addis Ababa, Gondar, Hawassa"
                        autoComplete="off"
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-800 focus:bg-white focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-stone-700">
                      Inquiry Type
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-800 focus:bg-white focus:outline-none transition-all"
                    >
                      <option>Recipe Submission</option>
                      <option>Spice Blend &amp; Roasting Question</option>
                      <option>Measurement or Ratio Feedback</option>
                      <option>General Culinary Note</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-stone-700">
                      Recipe Details or Message
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your ingredients, spice ratios, preparation notes, or question..."
                      autoComplete="off"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-800 focus:bg-white focus:outline-none transition-all leading-relaxed"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-stone-400">
                      No account or email required.
                    </span>
                    <button
                      type="submit"
                      className="rounded-full bg-stone-900 hover:bg-stone-800 px-6 py-2.5 text-xs font-semibold text-white shadow-2xs transition-colors"
                    >
                      Send Note →
                    </button>
                  </div>
                </form>
              )}
            </div>

            <ContactSidebar />
          </div>
        </main>
      </div>

      <footer className="border-t border-stone-200/80 bg-white/60 py-6 text-center text-xs text-stone-400">
        <div className="flex justify-center gap-4 mb-2">
          <Link href="/" prefetch={false} className="hover:text-stone-700">
            Recipes
          </Link>
          <Link href="/about" prefetch={false} className="hover:text-stone-700">
            About
          </Link>
          <Link
            href="/contact"
            prefetch={false}
            className="hover:text-stone-700"
          >
            Contact
          </Link>
        </div>
        Addis Kitchen • Culinary Spice Notes
      </footer>
    </div>
  );
}
