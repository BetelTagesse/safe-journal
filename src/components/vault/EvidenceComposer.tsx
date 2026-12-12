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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultId: session.vaultId }),
        });
        if (!challengeRes.ok) throw new Error("Challenge failed");
        const { nonce } = await challengeRes.json();
        const signature = await signChallengeNonce(
          session.verifierSecret,
          nonce,
        );

        // 4. Upload raw encrypted bytes to blind media endpoint
        const uploadRes = await fetch("/api/vault/media", {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
            "x-vault-id": session.vaultId,
            "x-signature": signature,
            "x-verifier-secret": session.verifierSecret,
          },
          body: new Uint8Array(encryptedBytes),
        });
        if (!uploadRes.ok) throw new Error("Media upload failed");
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
    } catch {
      setError("Could not encrypt and save record. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3.5"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          New Encrypted Record
        </h2>
        <span className="text-[11px] text-emerald-400">
          Auto-strips EXIF/GPS &amp; timestamps
        </span>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Short label (optional, e.g., Incident note)"
        autoComplete="off"
        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
      />

      <textarea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Describe what happened in your own words..."
        autoComplete="off"
        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 hover:border-slate-500">
          <span>
            {file
              ? `Selected: ${file.name}`
              : "+ Attach Photo or Audio (Metadata Scrubbed)"}
          </span>
          <input
            type="file"
            accept="image/*,audio/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={isSaving || (!note.trim() && !file)}
          className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 px-4 py-2 text-xs font-semibold text-white transition-colors"
        >
          {isSaving ? "Scrubbing & Encrypting..." : "Encrypt & Stamp"}
        </button>
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}
    </form>
  );
}
