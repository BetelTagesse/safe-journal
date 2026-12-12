// src/lib/storage/blindStore.ts
import crypto from "crypto";

export interface VaultRecord {
  verifierSecret: string;
  encryptedBlob: string;
}

export interface MediaRecord {
  vaultId: string;
  bytes: Uint8Array;
}

interface NonceEntry {
  nonce: string;
  expiresAt: number;
}

// Preserve across Next.js HMR in development
const globalStore = globalThis as unknown as {
  __nonces?: Map<string, NonceEntry>;
  __vaults?: Map<string, VaultRecord>;
  __media?: Map<string, MediaRecord>;
};

const nonces = (globalStore.__nonces ??= new Map());
const vaults = (globalStore.__vaults ??= new Map());
const media = (globalStore.__media ??= new Map());

export const NO_CACHE_HEADERS = {
  "Cache-Control":
    "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

/**
 * Issues a single-use 60-second challenge nonce for a VaultID.
 */
export function issueChallengeNonce(vaultId: string): string {
  const nonce = crypto.randomBytes(32).toString("base64url");
  nonces.set(vaultId, {
    nonce,
    expiresAt: Date.now() + 60_000,
  });
  return nonce;
}

/**
 * Verifies the client's HMAC signature against the stored nonce and immediately destroys the nonce.
 */
export function verifyAndConsumeNonce(
  vaultId: string,
  signatureHex: string,
  verifierSecret: string,
): boolean {
  const entry = nonces.get(vaultId);
  if (!entry || entry.expiresAt < Date.now()) {
    nonces.delete(vaultId);
    return false;
  }

  // Single-use: burn immediately to block replay attacks
  nonces.delete(vaultId);

  try {
    const keyBuffer = Buffer.from(verifierSecret, "base64url");
    const expectedHex = crypto
      .createHmac("sha256", keyBuffer)
      .update(entry.nonce)
      .digest("hex");

    const sigBuf = Buffer.from(signatureHex, "hex");
    const expBuf = Buffer.from(expectedHex, "hex");
    if (sigBuf.length !== expBuf.length) return false;

    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

export const blindVaultDb = {
  get: (vaultId: string) => vaults.get(vaultId),
  set: (vaultId: string, record: VaultRecord) => vaults.set(vaultId, record),
};

export const blindMediaDb = {
  get: (mediaId: string) => media.get(mediaId),
  set: (mediaId: string, record: MediaRecord) => media.set(mediaId, record),
};
