// src/components/shell/DecoyCoverApp.tsx
"use client";

import React, { useState } from "react";

interface DecoyCoverAppProps {
  onTriggerSetup: () => void;
  onAttemptUnlock: (phrase: string) => Promise<boolean>;
}

const DECOY_NOTES = [
  {
    title: "Spiced Ginger & Clove Infusion",
    prep: "10 mins • Steep covered",
    body: "Simmer 3 slices of fresh ginger root, 2 crushed cloves, and a cinnamon stick in 2 cups of water. Strain and add honey to taste.",
  },
  {
    title: "Roasted Barley & Cardamom Tea",
    prep: "8 mins • Caffeine-free",
    body: "Lightly toast whole barley grains until fragrant, then steep with 2 crushed green cardamom pods for a warm evening drink.",
  },
  {
    title: "Chamomile & Lemon Peel Soother",
    prep: "5 mins • Gentle heat",
    body: "Pour hot (not boiling) water over dried chamomile blossoms and a strip of fresh lemon zest. Cover for 5 minutes.",
  },
  {
    title: "Kitchen Measurement Quick-Guide",
    prep: "Reference Note",
    body: "1 tablespoon = 3 teaspoons (15 ml). 1 cup = 16 tablespoons (240 ml). Simmer temperature: 85°C–90°C.",
  },
];

const SETUP_KEYWORD = "ginger tea";

export default function DecoyCoverApp({
  onTriggerSetup,
  onAttemptUnlock,
}: DecoyCoverAppProps) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toLowerCase().replace(/\s+/g, " ");
    if (!cleaned) {
      setActiveFilter("");
      return;
    }

    // 1. First-time user setup keyword
    if (cleaned === SETUP_KEYWORD) {
      setQuery("");
      onTriggerSetup();
      return;
    }

    // 2. Return visit: 4 or more words attempts silent cryptographic unlock
    const words = cleaned.split(/[\s-]+/);
    if (words.length >= 4) {
      setIsChecking(true);
      const unlocked = await onAttemptUnlock(words.join("-"));
      setIsChecking(false);

      if (unlocked) {
        setQuery("");
        return;
      }
    }

    // 3. Fallback to normal decoy filtering (preserves plausible deniability)
    setActiveFilter(cleaned);
  };

  const filteredNotes = DECOY_NOTES.filter(
    (item) =>
      !activeFilter ||
      item.title.toLowerCase().includes(activeFilter) ||
      item.body.toLowerCase().includes(activeFilter),
  );

  return (
    <div className="min-h-screen bg-amber-50/50 text-stone-800 flex flex-col justify-between p-6">
      <div className="max-w-lg mx-auto w-full mt-8 space-y-6">
        <header className="border-b border-stone-200 pb-4">
          <h1 className="text-2xl font-serif font-semibold text-stone-900">
            Daily Pantry &amp; Tea Notes
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Personal herbal infusions, steeping times, and kitchen conversions.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes (e.g., chamomile, barley, measurements)..."
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-amber-600"
          />
          <button
            type="submit"
            disabled={isChecking}
            className="rounded-lg bg-stone-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
          >
            Search
          </button>
        </form>

        <div className="space-y-3">
          {filteredNotes.length > 0 ? (
            filteredNotes.map((note) => (
              <article
                key={note.title}
                className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex justify-between items-baseline">
                  <h2 className="font-medium text-stone-900">{note.title}</h2>
                  <span className="text-xs text-amber-800">{note.prep}</span>
                </div>
                <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                  {note.body}
                </p>
              </article>
            ))
          ) : (
            <p className="text-sm text-stone-500 text-center py-8">
              No matching kitchen notes found for &ldquo;{activeFilter}&rdquo;.
            </p>
          )}
        </div>
      </div>

      <footer className="text-center text-xs text-stone-400 mt-12 select-none">
        Kitchen Notes • Offline Reference v1.0
      </footer>
    </div>
  );
}
