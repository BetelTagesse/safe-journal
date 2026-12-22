// src/lib/crypto/courtExport.ts
import { VaultSession } from "./keyDerivation";
import { decryptBinaryBlob } from "./vaultCipher";
import { EvidenceEntry } from "@/hooks/useVolatileSession";

export async function downloadCourtEvidenceBundle(
  session: VaultSession,
  entry: EvidenceEntry,
): Promise<void> {
  return downloadFullCourtTimeline(session, [entry]);
}

export async function downloadFullCourtTimeline(
  session: VaultSession,
  entries: EvidenceEntry[],
): Promise<void> {
  const filesToDownload: { filename: string; blob: Blob }[] = [];
  const reportLines: string[] = [
    "============================================================",
    "   MASTER CRYPTOGRAPHIC EVIDENCE & CHAIN-OF-CUSTODY RECORD",
    "============================================================",
    `Exported At (UTC): ${new Date().toISOString()}`,
    `Total Sealed Records: ${entries.length}`,
    "",
  ];

  // Process oldest-to-newest for chronological court presentation
  const chronological = [...entries].reverse();

  for (let i = 0; i < chronological.length; i++) {
    const entry = chronological[i];
    const indexLabel = String(i + 1).padStart(2, "0");
    let attachedFilename = "None (Text Statement Only)";

    if (entry.mediaId && entry.mediaMime) {
      const res = await fetch(
        `/api/vault/media?id=${encodeURIComponent(entry.mediaId)}`,
        { headers: { "x-vault-id": session.vaultId } },
      );
      if (!res.ok)
        throw new Error(`Failed to fetch media for record ${indexLabel}`);

      const encryptedBuffer = await res.arrayBuffer();
      const plainBuffer = await decryptBinaryBlob(
        session.aesKey,
        encryptedBuffer,
      );
      const ext = entry.mediaMime.includes("audio") ? "webm" : "jpg";
      attachedFilename = `evidence-${indexLabel}-${entry.id.slice(0, 6)}.${ext}`;

      filesToDownload.push({
        filename: attachedFilename,
        blob: new Blob([plainBuffer], { type: entry.mediaMime }),
      });
    }

    const receiptObj = entry.timestampReceipt
      ? JSON.parse(entry.timestampReceipt)
      : null;

    reportLines.push(
      `--- RECORD #${indexLabel}: ${entry.title} ---`,
      `Record ID: ${entry.id}`,
      `Captured Date (UTC): ${entry.createdAt}`,
      `Accompanying File: ${attachedFilename}`,
      `SHA-256 Digital Fingerprint: ${entry.sha256Proof || "N/A"}`,
      `Server Attestation Timestamp: ${receiptObj?.attestedAt || "N/A"}`,
      `Server Cryptographic Signature: ${receiptObj?.serverAttestation || "N/A"}`,
      `Statement: ${entry.note || "(No text note attached)"}`,
      "",
    );
  }

  reportLines.push(
    "=== FORENSIC & COURT VERIFICATION INSTRUCTIONS ===",
    "1. Compute the SHA-256 hash of each accompanying evidence file.",
    "2. Confirm each hash matches the SHA-256 Digital Fingerprint listed above.",
    "3. Verify each Server Cryptographic Signature against the timestamping authority.",
  );

  filesToDownload.push({
    filename: `master-court-evidence-report-${new Date().toISOString().slice(0, 10)}.txt`,
    blob: new Blob([reportLines.join("\n")], {
      type: "text/plain;charset=utf-8",
    }),
  });

  for (const item of filesToDownload) {
    const url = URL.createObjectURL(item.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = item.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}
