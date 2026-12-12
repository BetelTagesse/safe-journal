// src/components/vault/TimelineEntryCard.tsx
"use client";

import React, { useState } from "react";
import { VaultSession } from "@/lib/crypto/keyDerivation";
import { decryptBinaryBlob } from "@/lib/crypto/vaultCipher";
import { EvidenceEntry } from "@/hooks/useVolatileSession";

interface TimelineEntryCardProps {
  session: VaultSession;
  entry: EvidenceEntry;
  createTrackedUrl: (buffer: ArrayBuffer, mimeType: string) => string;
  onRequestExport: (entry: EvidenceEntry) => void;
}

export default function TimelineEntryCard({
  session,
  entry,
  createTrackedUrl,
  onRequestExport,
}: TimelineEntryCardProps) {
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const handleDecryptAttachment = async () => {
    if (!entry.mediaId || !entry.mediaMime || mediaUrl) return;

    setIsDecrypting(true);
    try {
      const res = await fetch(
        `/api/vault/media?id=${encodeURIComponent(entry.mediaId)}`,
        { headers: { "x-vault-id": session.vaultId } },
      );
      if (!res.ok) throw new Error("Download failed");

      const encryptedBuffer = await res.arrayBuffer();
      const plainBuffer = await decryptBinaryBlob(
        session.aesKey,
        encryptedBuffer,
      );
      const tracked = createTrackedUrl(plainBuffer, entry.mediaMime);
      setMediaUrl(tracked);
    } finally {
      setIsDecrypting(false);
    }
  };

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
      <div className="flex flex-wrap justify-between items-start gap-2">
        <div>
          <h3 className="font-medium text-white text-sm">{entry.title}</h3>
          <time className="text-[11px] text-slate-400">
            {new Date(entry.createdAt).toLocaleString()}
          </time>
        </div>

        <div className="flex items-center gap-2">
          {entry.timestampReceipt && (
            <button
              type="button"
              onClick={() => setShowReceipt((prev) => !prev)}
              className="rounded bg-emerald-950 border border-emerald-500/30 px-2 py-0.5 text-[11px] text-emerald-300 hover:border-emerald-400"
            >
              Verified Timestamp ✓
            </button>
          )}

          <button
            type="button"
            onClick={() => onRequestExport(entry)}
            className="rounded border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] text-slate-200 hover:border-amber-400 hover:text-amber-300"
          >
            Export for Court
          </button>
        </div>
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
              disabled={isDecrypting}
              onClick={handleDecryptAttachment}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:border-emerald-500"
            >
              {isDecrypting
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
            <audio controls src={mediaUrl} className="w-full mt-1" />
          )}
        </div>
      )}

      {showReceipt && entry.timestampReceipt && (
        <pre className="overflow-x-auto rounded-lg bg-slate-950 border border-slate-800 p-3 text-[11px] text-slate-400 font-mono">
          {JSON.stringify(JSON.parse(entry.timestampReceipt), null, 2)}
        </pre>
      )}
    </article>
  );
}
