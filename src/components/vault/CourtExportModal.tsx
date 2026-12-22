// src/components/vault/CourtExportModal.tsx
"use client";

import React, { useState } from "react";
import { VaultSession } from "@/lib/crypto/keyDerivation";
import { downloadFullCourtTimeline } from "@/lib/crypto/courtExport";
import { EvidenceEntry } from "@/hooks/useVolatileSession";

interface CourtExportModalProps {
  session: VaultSession;
  entriesToExport: EvidenceEntry[] | null;
  onClose: () => void;
}

export default function CourtExportModal({
  session,
  entriesToExport,
  onClose,
}: CourtExportModalProps) {
  const [isExporting, setIsExporting] = useState(false);

  if (!entriesToExport || entriesToExport.length === 0) return null;

  const isBulk = entriesToExport.length > 1;

  const handleConfirmDownload = async () => {
    setIsExporting(true);
    try {
      await downloadFullCourtTimeline(session, entriesToExport);
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl border border-amber-500/40 bg-slate-900 p-6 shadow-2xl space-y-5">
        <h3 className="text-base font-bold text-amber-300">
          Safety Check Before Downloading{" "}
          {isBulk ? `All ${entriesToExport.length} Records` : "Record"}
        </h3>

        <p className="text-sm text-slate-300 leading-relaxed">
          Exporting saves <strong className="text-white">unencrypted</strong>{" "}
          files (
          {isBulk
            ? `all ${entriesToExport.length} evidence files and your Master Chain-of-Custody Report`
            : "your photo/audio and verification certificate"}
          ) onto this device&apos;s Downloads folder. Only proceed if you are on
          a safe device—such as a trusted advocate&apos;s, clinic&apos;s, or
          lawyer&apos;s computer.
        </p>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={handleConfirmDownload}
            className="rounded-xl bg-amber-600 hover:bg-amber-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {isExporting
              ? "Decrypting Bundle..."
              : "I Am on a Safe Device — Download"}
          </button>
        </div>
      </div>
    </div>
  );
}
