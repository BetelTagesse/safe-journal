// src/components/vault/EvidenceComposer.tsx
"use client";

import React, { useState } from "react";
import { VaultSession, signChallengeNonce } from "@/lib/crypto/keyDerivation";
import { encryptBinaryBlob } from "@/lib/crypto/vaultCipher";
import { scrubImageMetadata, computeSha256Hex } from "@/lib/media/exifScrubber";
import { scrubAudioMetadata } from "@/lib/media/audioScrubber";
import { EvidenceEntry } from "@/hooks/useVolatileSession";

interface EvidenceComposerProps {
  session: VaultSession;
  onEntrySaved: (newEntry: EvidenceEntry) => Promise<void>;
}

export default function EvidenceComposer({
  session,
  onEntrySaved,
}: EvidenceComposerProps) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim() && !file) return;

    setIsSaving(true);
    setError("");

    try {
      let mediaId: string | undefined;
      let mediaMime: string | undefined;
      let sha256Proof: string;

      if (file) {
        // 1. Scrub EXIF/GPS or audio tags in RAM
        const scrubbed = file.type.startsWith("image/")
          ? await scrubImageMetadata(file)
          : await scrubAudioMetadata(file);

        sha256Proof = scrubbed.sha256Hex;
        mediaMime = scrubbed.mimeType;

        // 2. Encrypt binary buffer with AES-256-GCM
        const encryptedBytes = await encryptBinaryBlob(
          session.aesKey,
          scrubbed.cleanBuffer,
        );

        // 3. Get single-use challenge nonce for media upload
        const challengeRes = await fetch("/api/auth/challenge", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultId: session.vaultId }),
        });
        if (!challengeRes.ok) {
          throw new Error(`Media challenge failed (${challengeRes.status})`);
        }
        const { nonce } = await challengeRes.json();
        const signature = await signChallengeNonce(
          session.verifierSecret,
          nonce,
        );

        // 4. Upload raw encrypted bytes to blind media endpoint
        const uploadRes = await fetch("/api/vault/media", {
          method: "POST",
          cache: "no-store",
          headers: {
            "Content-Type": "application/octet-stream",
            "x-vault-id": session.vaultId,
            "x-signature": signature,
            "x-verifier-secret": session.verifierSecret,
          },
          body: new Uint8Array(encryptedBytes),
        });
        if (!uploadRes.ok) {
          const errData = await uploadRes.json().catch(() => ({}));
          throw new Error(
            errData.error || `Media upload failed (${uploadRes.status})`,
          );
        }
        const uploadData = await uploadRes.json();
        mediaId = uploadData.mediaId;
      } else {
        // Hash text entry when no media file is attached
        const textBuffer = new TextEncoder().encode(
          `${title.trim()}|${note.trim()}`,
        ).buffer;
        sha256Proof = await computeSha256Hex(textBuffer);
      }

      // 5. Request blind cryptographic timestamp receipt using ONLY the SHA-256 hash
      const tsRes = await fetch("/api/timestamp", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sha256Hex: sha256Proof }),
      });
      const tsData = tsRes.ok ? await tsRes.json() : null;

      const newEntry: EvidenceEntry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        title: title.trim() || "Untitled Record",
        note: note.trim(),
        mediaId,
        mediaMime,
        sha256Proof,
        timestampReceipt: tsData?.receipt
          ? JSON.stringify(tsData.receipt)
          : undefined,
      };

      await onEntrySaved(newEntry);

      // Wipe form inputs from RAM
      setTitle("");
      setNote("");
      setFile(null);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not encrypt and save record.";
      setError(`Save failed: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-800 bg-slate-900/80 backdrop-blur-xs p-5 shadow-lg space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <h2 className="text-sm font-bold tracking-tight text-white">
          New Encrypted Record
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          EXIF/GPS Scrubbed + SHA-256 Stamped
        </span>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Short label (optional, e.g., Incident note)"
        autoComplete="off"
        className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 focus:outline-none transition-all"
      />

      <textarea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Describe what happened in your own words..."
        autoComplete="off"
        className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 focus:outline-none transition-all leading-relaxed"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-slate-700/90 bg-slate-950 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-emerald-500/60 hover:text-white transition-colors">
            <span className="truncate max-w-[210px]">
              {file ? file.name : "+ Attach Photo or Audio"}
            </span>
            <input
              type="file"
              accept="image/*,audio/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          {file && (
            <button
              type="button"
              onClick={() => setFile(null)}
              className="text-xs text-slate-400 hover:text-rose-400 px-1.5"
            >
              Clear
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isSaving || (!note.trim() && !file)}
          className="rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors"
        >
          {isSaving ? "Scrubbing & Encrypting..." : "Encrypt & Stamp"}
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
          {error}
        </p>
      )}
    </form>
  );
}
