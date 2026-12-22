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
      className="space-y-5 rounded-2xl border border-[#E9DED2] bg-white p-5 sm:p-6 shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0E8DF] pb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a3412]">
            Private documentation
          </span>

          <h2 className="mt-1 font-serif text-xl font-semibold tracking-tight text-stone-900">
            New Encrypted Record
          </h2>

          <p className="mt-1 text-xs text-stone-500">
            Add a private note or attach supporting media.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E9DED2] bg-[#FAF8F5] px-3 py-2 text-[10px] font-semibold text-[#9a3412]">
          <span className="h-2 w-2 rounded-full bg-[#9a3412]" />
          SHA-256 Protected
        </span>
      </div>

      {/* Title */}
      <div className="space-y-1.5">
        <label
          htmlFor="evidence-title"
          className="block text-xs font-semibold text-stone-700"
        >
          Record title
          <span className="ml-1 font-normal text-stone-400">(Optional)</span>
        </label>

        <input
          id="evidence-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Incident note"
          autoComplete="off"
          className="w-full rounded-xl border border-[#E9DED2] bg-[#FAF8F5] px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition-all focus:border-[#9a3412] focus:ring-2 focus:ring-[#9a3412]/10"
        />
      </div>

      {/* Note */}
      <div className="space-y-1.5">
        <label
          htmlFor="evidence-note"
          className="block text-xs font-semibold text-stone-700"
        >
          Your note
        </label>

        <textarea
          id="evidence-note"
          rows={5}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Describe what happened in your own words..."
          autoComplete="off"
          className="w-full resize-y rounded-xl border border-[#E9DED2] bg-[#FAF8F5] px-4 py-3 text-sm leading-relaxed text-stone-800 placeholder:text-stone-400 outline-none transition-all focus:border-[#9a3412] focus:ring-2 focus:ring-[#9a3412]/10"
        />
      </div>

      {/* Attachment */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-stone-700">
          Supporting media
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E9DED2] bg-[#FAF8F5] px-4 py-3 text-sm font-medium text-stone-700 transition-all hover:border-[#9a3412]/50 hover:bg-[#F5EFE8]">
            <span className="text-lg text-[#9a3412]">+</span>
            Attach Photo or Audio
            <input
              type="file"
              accept="image/*,audio/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="sr-only"
            />
          </label>

          {file && (
            <div className="flex max-w-full items-center gap-2 rounded-lg bg-[#FAF8F5] px-3 py-2">
              <span className="max-w-[180px] truncate text-xs font-medium text-stone-700">
                {file.name}
              </span>

              <button
                type="button"
                onClick={() => setFile(null)}
                aria-label="Remove attachment"
                className="text-xs font-semibold text-[#9a3412] hover:text-[#7c2d12]"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-stone-400">
          Image metadata and audio tags are scrubbed before encryption.
        </p>
      </div>

      {/* Security Information */}
      <div className="flex gap-3 rounded-xl border border-[#E9DED2] bg-[#FAF8F5] p-3.5">
        <span className="mt-0.5 text-[#9a3412]">◆</span>

        <div>
          <p className="text-xs font-semibold text-stone-800">
            Private by design
          </p>

          <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
            Your evidence is encrypted before upload. A SHA-256 fingerprint is
            used to request a timestamp receipt.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700"
        >
          {error}
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end border-t border-[#F0E8DF] pt-4">
        <button
          type="submit"
          disabled={isSaving || (!note.trim() && !file)}
          className="w-full sm:w-auto rounded-xl bg-[#9a3412] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#7c2d12] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] focus-visible:ring-offset-2"
        >
          {isSaving ? "Scrubbing & Encrypting..." : "Encrypt & Stamp →"}
        </button>
      </div>
    </form>
  );
}
