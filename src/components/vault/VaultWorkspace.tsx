// src/components/vault/VaultWorkspace.tsx
"use client";

import React, { useState } from "react";
import { VaultSession, signChallengeNonce } from "@/lib/crypto/keyDerivation";
import { encryptVaultJson, decryptBinaryBlob } from "@/lib/crypto/vaultCipher";
import { EvidenceEntry } from "@/hooks/useVolatileSession";
import EvidenceComposer from "./EvidenceComposer";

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
  const [decryptedMediaUrls, setDecryptedMediaUrls] = useState<
    Record<string, string>
  >({});
  const [loadingMediaId, setLoadingMediaId] = useState<string | null>(null);
  const [expandedReceiptId, setExpandedReceiptId] = useState<string | null>(
    null,
  );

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

  const handleDecryptAttachment = async (entry: EvidenceEntry) => {
    if (!entry.mediaId || !entry.mediaMime || decryptedMediaUrls[entry.mediaId])
      return;

    setLoadingMediaId(entry.mediaId);
    try {
      const res = await fetch(
        `/api/vault/media?id=${encodeURIComponent(entry.mediaId)}`,
        {
          headers: { "x-vault-id": session.vaultId },
        },
      );
      if (!res.ok) throw new Error("Download failed");

      const encryptedBuffer = await res.arrayBuffer();
      const plainBuffer = await decryptBinaryBlob(
        session.aesKey,
        encryptedBuffer,
      );
      const blobUrl = createTrackedUrl(plainBuffer, entry.mediaMime);

      setDecryptedMediaUrls((prev) => ({ ...prev, [entry.mediaId!]: blobUrl }));
    } finally {
      setLoadingMediaId(null);
    }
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
            entries.map((entry) => {
              const mediaUrl = entry.mediaId
                ? decryptedMediaUrls[entry.mediaId]
                : undefined;
              return (
                <article
                  key={entry.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-medium text-white text-sm">
                        {entry.title}
                      </h3>
                      <time className="text-[11px] text-slate-400">
                        {new Date(entry.createdAt).toLocaleString()}
                      </time>
                    </div>
                    {entry.timestampReceipt && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedReceiptId(
                            expandedReceiptId === entry.id ? null : entry.id,
                          )
                        }
                        className="rounded bg-emerald-950 border border-emerald-500/30 px-2 py-0.5 text-[11px] text-emerald-300 hover:border-emerald-400"
                      >
                        Verified Timestamp ✓
                      </button>
                    )}
                  </div>

                  {entry.note && (
                    <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {entry.note}
                    </p>
                  )}

                  {entry.mediaId && (
                    <div>
                      {!mediaUrl ? (
                        <button
                          type="button"
                          disabled={loadingMediaId === entry.mediaId}
                          onClick={() => handleDecryptAttachment(entry)}
                          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:border-emerald-500"
                        >
                          {loadingMediaId === entry.mediaId
                            ? "Decrypting in memory..."
                            : "Decrypt & View Attachment"}
                        </button>
                      ) : entry.mediaMime?.startsWith("image/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaUrl}
                          alt="Decrypted attachment"
                          className="max-h-80 rounded-lg border border-slate-700 object-contain"
                        />
                      ) : (
                        <audio
                          controls
                          src={mediaUrl}
                          className="w-full mt-1"
                        />
                      )}
                    </div>
                  )}

                  {expandedReceiptId === entry.id && entry.timestampReceipt && (
                    <pre className="overflow-x-auto rounded-lg bg-slate-950 border border-slate-800 p-3 text-[11px] text-slate-400 font-mono">
                      {JSON.stringify(
                        JSON.parse(entry.timestampReceipt),
                        null,
                        2,
                      )}
                    </pre>
                  )}
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
