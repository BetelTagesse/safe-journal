// src/app/recipes/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  fetchDecoyRecipeById,
  fetchDecoyCulinaryNotes,
  CulinaryNote,
  slugifyTitle,
} from "@/lib/storage/decoyClient";
import DecoyHeader from "@/components/shell/DecoyHeader";
import CulinaryDetailPage from "@/components/shell/CulinaryDetailPage";
import DecoyFooter from "@/components/shell/DecoyFooter";

export default function SingleRecipeRoutePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [note, setNote] = useState<CulinaryNote | null>(null);
  const [related, setRelated] = useState<CulinaryNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const recipeId = decodeURIComponent(params.id || "");

    async function load() {
      setIsLoading(true);
      const found = await fetchDecoyRecipeById(recipeId);
      if (!active) return;

      setNote(found);
      if (found) {
        const siblings = await fetchDecoyCulinaryNotes(found.category);
        if (active) {
          setRelated(siblings.filter((s) => s.id !== found.id).slice(0, 2));
        }
      }
      setIsLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      <div>
        <DecoyHeader isStandalonePage />

        {isLoading ? (
          <div className="max-w-3xl mx-auto px-6 py-12">
            <div className="h-80 rounded-2xl bg-white border border-stone-200 animate-pulse" />
          </div>
        ) : note ? (
          <CulinaryDetailPage
            note={note}
            relatedNotes={related}
            onBack={() => router.push("/recipes")}
            onSelectRelated={(next) =>
              router.push(`/recipes/${slugifyTitle(next.title)}`)
            }
          />
        ) : (
          <div className="max-w-md mx-auto px-6 py-16 text-center space-y-4">
            <h1 className="font-serif text-2xl font-bold">Recipe Not Found</h1>
            <button
              type="button"
              onClick={() => router.push("/recipes")}
              className="rounded-full bg-stone-900 px-5 py-2 text-xs font-semibold text-white"
            >
              Browse All Recipes
            </button>
          </div>
        )}
      </div>

      <DecoyFooter />
    </div>
  );
}
