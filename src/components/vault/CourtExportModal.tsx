// src/components/vault/CourtExportModal.tsx
"use client";

import React, { useState } from "react";
import { VaultSession } from "@/lib/crypto/keyDerivation";
import { downloadCourtEvidenceBundle } from "@/lib/crypto/courtExport";
import { EvidenceEntry } from "@/hooks/useVolatileSession";

interface CourtExportModalProps {
  session: VaultSession;
  entry: EvidenceEntry | null;
  onClose: () => void;
}

export default function CourtExportModal({
  session,
  entry,
  onClose,
}: CourtExportModalProps) {
  const [isExporting, setIsExporting] = useState(false);

  if (!entry) return null;

  const handleConfirmDownload = async () => {
    setIsExporting(true);
    try {
      await downloadCourtEvidenceBundle(session, entry);
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-xl border border-amber-500/40 bg-slate-900 p-5 space-y-4">
        <h3 className="text-base font-semibold text-amber-300">
          Safety Check Before Downloading
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          Exporting saves <strong>unencrypted</strong> files (your photo/audio
          and verification certificate) onto this device&apos;s Downloads
          folder. Only proceed if you are on a safe device—such as a trusted
          advocate&apos;s, clinic&apos;s, or lawyer&apos;s computer.
        </p>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={handleConfirmDownload}
            className="rounded-lg bg-amber-600 hover:bg-amber-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {isExporting ? "Decrypting..." : "I Am on a Safe Device — Download"}
          </button>
        </div>
      </div>
    </div>
  );
}
