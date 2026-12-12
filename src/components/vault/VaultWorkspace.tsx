// src/components/vault/VaultWorkspace.tsx
"use client";

import React, { useState } from "react";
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
  const [exportTarget, setExportTarget] = useState<EvidenceEntry | null>(null);

  const handleSaveNewEntry = async (newEntry: EvidenceEntry) => {
    const updated = [newEntry, ...entries];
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
    if (!updateRes.ok) throw new Error("Failed to sync encrypted vault");

    onEntriesUpdated(updated);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-lg font-semibold text-white">
              Private Evidence Vault
            </h1>
            <p className="text-xs text-emerald-400">
              RAM-Only Session • Switching tabs or closing immediately wipes
              keys
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLockToDecoy}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-900"
            >
              Lock to Notes
            </button>
            <button
              type="button"
              onClick={onQuickExit}
              className="rounded-lg bg-rose-600 hover:bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Quick Exit (ESC)
            </button>
          </div>
        </header>

        <EvidenceComposer session={session} onEntrySaved={handleSaveNewEntry} />

        <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
            Timestamped Timeline ({entries.length})
          </h2>

          {entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
              No records yet. Your entries are encrypted on your device before
              upload.
            </div>
          ) : (
            entries.map((entry) => (
              <TimelineEntryCard
                key={entry.id}
                session={session}
                entry={entry}
                createTrackedUrl={createTrackedUrl}
                onRequestExport={setExportTarget}
              />
            ))
          )}
        </section>
      </div>

      <CourtExportModal
        session={session}
        entry={exportTarget}
        onClose={() => setExportTarget(null)}
      />
    </div>
  );
}
