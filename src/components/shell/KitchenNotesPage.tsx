// src/components/shell/KitchenNotesPage.tsx
"use client";

import React, { useState } from "react";

export default function KitchenNotesPage() {
  const [quickList, setQuickList] = useState<string[]>([
    "2 kg red onions (for weekly wat base)",
    "Fresh korarima pods & ginger root",
    "Brown teff flour",
  ]);
  const [newItem, setNewItem] = useState("");

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    setQuickList((prev) => [newItem.trim(), ...prev]);
    setNewItem("");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">
            Session Market &amp; Spice Checklist
          </h2>
          <p className="text-xs text-stone-500">
            Temporary shopping list for this kitchen session (clears
            automatically when tab closes).
          </p>
        </div>

        <form onSubmit={addItem} className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add ingredient to pick up..."
            autoComplete="off"
            className="flex-1 rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-sm focus:border-amber-600 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-medium text-white"
          >
            Add
          </button>
        </form>

        <ul className="divide-y divide-stone-100">
          {quickList.map((item, idx) => (
            <li
              key={idx}
              className="py-2.5 flex items-center justify-between text-sm text-stone-700"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() =>
                  setQuickList((prev) => prev.filter((_, i) => i !== idx))
                }
                className="text-xs text-stone-400 hover:text-rose-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
