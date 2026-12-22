// src/components/vault/VaultWorkspace.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { VaultSession, signChallengeNonce } from "@/lib/crypto/keyDerivation";
import { encryptVaultJson } from "@/lib/crypto/vaultCipher";
import { EvidenceEntry } from "@/hooks/useVolatileSession";
import EvidenceComposer from "./EvidenceComposer";
import TimelineEntryCard from "./TimelineEntryCard";
import CourtExportModal from "./CourtExportModal";

interface VaultWorkspaceProps {
  session: VaultSession;
  entries: EvidenceEntry[];
  onEntriesUpdated: (updated: EvidenceEntry[]) => void;
  createTrackedUrl: (buffer: ArrayBuffer, mimeType: string) => string;
  onLockToDecoy: () => void;
  onQuickExit: () => void;
}

export default function VaultWorkspace({
  session,
  entries,
  onEntriesUpdated,
  createTrackedUrl,
  onLockToDecoy,
  onQuickExit,
}: VaultWorkspaceProps) {
  const [exportTargets, setExportTargets] = useState<EvidenceEntry[] | null>(
    null,
  );
  const entriesRef = useRef<EvidenceEntry[]>(entries);

  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  const handleSaveNewEntry = async (newEntry: EvidenceEntry) => {
    const updated = [newEntry, ...entriesRef.current];
    const encryptedBlob = await encryptVaultJson(session.aesKey, updated);

    const challengeRes = await fetch("/api/auth/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vaultId: session.vaultId }),
    });
    if (!challengeRes.ok) throw new Error("Challenge failed");
    const { nonce } = await challengeRes.json();
    const signature = await signChallengeNonce(session.verifierSecret, nonce);

    const updateRes = await fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "UPDATE",
        vaultId: session.vaultId,
        signature,
        verifierSecret: session.verifierSecret,
        encryptedBlob,
      }),
    });
    if (!updateRes.ok) {
      const errBody = await updateRes.json().catch(() => ({}));
      throw new Error(errBody.error || "Failed to sync encrypted vault");
    }

    entriesRef.current = updated;
    onEntriesUpdated(updated);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-6 sm:p-6 selection:bg-emerald-500/30">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <h1 className="text-lg font-bold tracking-tight text-white">
                Private Evidence Vault
              </h1>
            </div>
            <p className="text-xs text-slate-400">
              RAM-Only Session • Switching tabs or closing immediately wipes
              keys
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLockToDecoy}
              className="rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
            >
              Lock to Notes
            </button>
            <button
              type="button"
              onClick={onQuickExit}
              className="rounded-full bg-rose-600 hover:bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors"
            >
              Quick Exit (ESC)
            </button>
          </div>
        </header>

        <EvidenceComposer session={session} onEntrySaved={handleSaveNewEntry} />

        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs uppercase tracking-wider text-slate-400 font-bold">
              Timestamped Timeline ({entries.length})
            </h2>

            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => setExportTargets(entries)}
                className="rounded-full bg-amber-600/20 border border-amber-500/40 px-3.5 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-600/30 transition-colors"
              >
                Export All for Court ({entries.length})
              </button>
            )}
          </div>

          {entries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-10 text-center space-y-1">
              <p className="text-sm font-medium text-slate-400">
                No records yet
              </p>
              <p className="text-xs text-slate-500">
                Your notes and media are scrubbed and encrypted in RAM before
                upload.
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <TimelineEntryCard
                key={entry.id}
                session={session}
                entry={entry}
                createTrackedUrl={createTrackedUrl}
                onRequestExport={(singleEntry) =>
                  setExportTargets([singleEntry])
                }
              />
            ))
          )}
        </section>
      </div>

      <CourtExportModal
        session={session}
        entriesToExport={exportTargets}
        onClose={() => setExportTargets(null)}
      />
    </div>
  );
}
