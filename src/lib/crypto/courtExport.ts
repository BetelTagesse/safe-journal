// src/lib/crypto/courtExport.ts
import { VaultSession } from "./keyDerivation";
import { decryptBinaryBlob } from "./vaultCipher";
import { EvidenceEntry } from "@/hooks/useVolatileSession";

export async function downloadCourtEvidenceBundle(
  session: VaultSession,
  entry: EvidenceEntry,
): Promise<void> {
  const filesToDownload: { filename: string; blob: Blob }[] = [];

  // 1. Decrypt media file in RAM if attached
  if (entry.mediaId && entry.mediaMime) {
    const res = await fetch(
      `/api/vault/media?id=${encodeURIComponent(entry.mediaId)}`,
      { headers: { "x-vault-id": session.vaultId } },
    );
    if (!res.ok) throw new Error("Failed to fetch encrypted media");

    const encryptedBuffer = await res.arrayBuffer();
    const plainBuffer = await decryptBinaryBlob(
      session.aesKey,
      encryptedBuffer,
    );
    const ext = entry.mediaMime.includes("audio") ? "webm" : "jpg";

    filesToDownload.push({
      filename: `evidence-${entry.id.slice(0, 8)}.${ext}`,
      blob: new Blob([plainBuffer], { type: entry.mediaMime }),
    });
  }

  // 2. Generate Chain of Custody & Cryptographic Verification Certificate
  const receiptObj = entry.timestampReceipt
    ? JSON.parse(entry.timestampReceipt)
    : null;

  const reportText = [
    "=== CRYPTOGRAPHIC EVIDENCE & TIMESTAMP RECORD ===",
    `Record ID: ${entry.id}`,
    `Record Title: ${entry.title}`,
    `Recorded Date (UTC): ${entry.createdAt}`,
    `SHA-256 Digital Fingerprint: ${entry.sha256Proof || "N/A"}`,
    `Server Attestation Timestamp: ${receiptObj?.attestedAt || "N/A"}`,
    `Server Cryptographic Signature: ${receiptObj?.serverAttestation || "N/A"}`,
    "",
    "--- Survivor Statement ---",
    entry.note || "(No text note attached)",
    "",
    "--- Court / Forensic Verification Instructions ---",
    "1. Compute the SHA-256 hash of the accompanying media file (or statement).",
    "2. Confirm it matches the SHA-256 Digital Fingerprint above.",
    "3. Verify the Server Cryptographic Signature against the timestamping authority.",
  ].join("\n");

  filesToDownload.push({
    filename: `verification-certificate-${entry.id.slice(0, 8)}.txt`,
    blob: new Blob([reportText], { type: "text/plain;charset=utf-8" }),
  });

  // 3. Trigger browser downloads and immediately revoke temporary URLs
  for (const item of filesToDownload) {
    const url = URL.createObjectURL(item.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = item.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
