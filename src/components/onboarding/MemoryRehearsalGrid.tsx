// src/components/onboarding/MemoryRehearsalGrid.tsx
"use client";

import React, { useState, useMemo } from "react";

interface MemoryRehearsalGridProps {
  targetPhrase: string[];
  wordPool: string[];
  onSuccess: () => void;
  onResetToView: () => void;
}

export default function MemoryRehearsalGrid({
  targetPhrase,
  wordPool,
  onSuccess,
  onResetToView,
}: MemoryRehearsalGridProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const gridWords = useMemo(() => {
    const distractors = wordPool
      .filter((w) => !targetPhrase.includes(w))
      .slice(0, 8);
    const combined = [...targetPhrase, ...distractors];
    // Deterministic-looking shuffle via crypto.getRandomValues
    const rand = new Uint32Array(combined.length);
    window.crypto.getRandomValues(rand);
    return combined
      .map((word, idx) => ({ word, sort: rand[idx] }))
      .sort((a, b) => a.sort - b.sort)
      .map((item) => item.word);
  }, [targetPhrase, wordPool]);

  const handleSelect = (word: string) => {
    if (selected.includes(word) || errorMsg) return;

    const next = [...selected, word];
    setSelected(next);

    const expectedWord = targetPhrase[next.length - 1];
    if (word !== expectedWord) {
      setErrorMsg("Incorrect order—let’s review your 4 words again.");
      setTimeout(() => {
        setSelected([]);
        setErrorMsg("");
        onResetToView();
      }, 1200);
      return;
    }

    if (next.length === targetPhrase.length) {
      onSuccess();
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-white">Quick Memory Check</h2>
        <p className="text-sm text-slate-300 mt-1">
          Tap your 4 words in exact order ({selected.length} of{" "}
          {targetPhrase.length}):
        </p>
      </div>

      <div className="flex flex-wrap gap-2 min-h-[2.25rem] items-center">
        {selected.map((word, idx) => (
          <span
            key={word}
            className="rounded-md bg-emerald-950 border border-emerald-500/40 px-2.5 py-1 text-xs font-medium text-emerald-300"
          >
            {idx + 1}. {word}
          </span>
        ))}
      </div>

      {errorMsg && (
        <p className="text-sm text-rose-400 font-medium">{errorMsg}</p>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        {gridWords.map((word) => {
          const isPicked = selected.includes(word);
          return (
            <button
              key={word}
              type="button"
              disabled={isPicked}
              onClick={() => handleSelect(word)}
              className="rounded-lg border border-slate-700 bg-slate-900 py-3 text-sm font-medium text-slate-100 hover:border-emerald-500 disabled:opacity-25 transition-colors"
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
}
