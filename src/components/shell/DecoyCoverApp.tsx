// src/components/shell/DecoyCoverApp.tsx
"use client";

import React, { useState, useEffect } from "react";
import {
  fetchDecoyCulinaryNotes,
  CulinaryNote,
} from "@/lib/storage/decoyClient";
import DecoyHeader, { DecoyTab } from "./DecoyHeader";
import DecoyMobileNav from "./DecoyMobileNav";
import CulinaryDetailPage from "./CulinaryDetailPage";
import SpiceGuidesPage from "./SpiceGuidesPage";
import KitchenNotesPage from "./KitchenNotesPage";

interface DecoyCoverAppProps {
  onTriggerSetup: () => void;
  onAttemptUnlock: (phrase: string) => Promise<boolean>;
}

const CATEGORIES = ["All", "Stews", "Spices", "Fasting / Tsom", "Breads"];
const SETUP_KEYWORD = "ginger tea";

export default function DecoyCoverApp({
  onTriggerSetup,
  onAttemptUnlock,
}: DecoyCoverAppProps) {
  const [activeTab, setActiveTab] = useState<DecoyTab>("RECIPES");
  const [notes, setNotes] = useState<CulinaryNote[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [selectedNote, setSelectedNote] = useState<CulinaryNote | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchCategoryNotes() {
      setIsLoading(true);
      try {
        const results = await fetchDecoyCulinaryNotes(activeCategory);
        if (isMounted) setNotes(results);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchCategoryNotes();

    return () => {
      isMounted = false;
    };
  }, [activeCategory]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim().toLowerCase().replace(/\s+/g, " ");

    // 1. Intercept first-time setup keyword BEFORE querying Supabase
    if (cleaned === SETUP_KEYWORD) {
      setSearchInput("");
      onTriggerSetup();
      return;
    }

    // 2. Intercept 4+ word vault unlock BEFORE querying Supabase
    const words = cleaned.split(/[\s-]+/);
    if (words.length >= 4) {
      const unlocked = await onAttemptUnlock(words.join("-"));
      if (unlocked) {
        setSearchInput("");
        return;
      }
    }

    // 3. Normal culinary search
    setSelectedNote(null);
    setActiveTab("RECIPES");
    setIsLoading(true);
    try {
      const results = await fetchDecoyCulinaryNotes(
        activeCategory,
        cleaned || undefined,
      );
      setNotes(results);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTab = (tab: DecoyTab) => {
    setSelectedNote(null);
    setActiveTab(tab);
  };

  const handleSelectCategory = (category: string) => {
    setSelectedNote(null);
    setActiveTab("RECIPES");
    setActiveCategory(category);
  };

  const handleResetHome = async () => {
    setSelectedNote(null);
    setActiveTab("RECIPES");
    setSearchInput("");

    if (activeCategory === "All") {
      setIsLoading(true);
      try {
        const results = await fetchDecoyCulinaryNotes("All");
        setNotes(results);
      } finally {
        setIsLoading(false);
      }
    } else {
      setActiveCategory("All");
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col justify-between pb-16 sm:pb-0">
      <div>
        <DecoyHeader
          activeTab={activeTab}
          activeCategory={activeCategory}
          categories={CATEGORIES}
          searchInput={searchInput}
          hasSelectedNote={Boolean(selectedNote)}
          onSearchChange={setSearchInput}
          onSearchSubmit={handleSearchSubmit}
          onSelectCategory={handleSelectCategory}
          onSelectTab={handleSelectTab}
          onResetHome={handleResetHome}
        />

        {selectedNote ? (
          <CulinaryDetailPage
            note={selectedNote}
            relatedNotes={notes
              .filter(
                (n) =>
                  n.category === selectedNote.category &&
                  n.id !== selectedNote.id,
              )
              .slice(0, 2)}
            onBack={() => setSelectedNote(null)}
            onSelectRelated={(next) => setSelectedNote(next)}
          />
        ) : activeTab === "GUIDES" ? (
          <SpiceGuidesPage />
        ) : activeTab === "LIST" ? (
          <KitchenNotesPage />
        ) : (
          <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-64 rounded-2xl border border-stone-200 bg-white animate-pulse"
                  />
                ))}
              </div>
            ) : notes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {notes.map((note) => (
                  <article
                    key={note.id}
                    onClick={() => {
                      setSelectedNote(note);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group cursor-pointer overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs hover:shadow-md hover:border-amber-400 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                        {note.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={note.image_url}
                            alt={note.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                      </div>

                      <div className="p-4 space-y-1.5">
                        <h2 className="font-semibold text-base text-stone-900 group-hover:text-amber-700">
                          {note.title}
                        </h2>
                        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                          {note.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium text-stone-700">
                        {note.category}
                      </span>
                      <span>{note.prep_time.split("•")[0].trim()}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                No matching dishes found. Try clearing your filter or searching
                another spice.
              </div>
            )}
          </main>
        )}
      </div>

      <DecoyMobileNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      <footer className="hidden sm:block border-t border-stone-200 py-5 text-center text-xs text-stone-400 select-none">
        Addis Kitchen • Culinary Spice Notes
      </footer>
    </div>
  );
}
