// src/lib/crypto/keyDerivation.ts

export interface VaultSession {
  vaultId: string;
  aesKey: CryptoKey;
  verifierSecret: string; // Base64URL subkey used to sign server challenges
}

const APP_SALT = new TextEncoder().encode("zero-footprint-gbv-vault-v1");

export function toBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function fromBase64Url(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "=",
  );
  const bin = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/**
 * Deterministically derives a 512-bit master seed from the 4-word phrase,
 * splitting it into an Auth Identity (first 256 bits) and AES-GCM Key (second 256 bits).
 */
export async function deriveVaultSession(
  phrase: string,
): Promise<VaultSession> {
  const encoder = new TextEncoder();
  const normalizedPhrase = phrase
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "-");

  const baseKey = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(normalizedPhrase),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  // Derive 512 bits (64 bytes)
  const masterBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: APP_SALT,
      iterations: 310000,
      hash: "SHA-256",
    },
    baseKey,
    512,
  );

  const seedBytes = new Uint8Array(masterBits);
  const authSeed = seedBytes.slice(0, 32); // Identity & challenge signing
  const encSeed = seedBytes.slice(32, 64); // Local AES-256-GCM encryption

  // Import non-extractable AES-256-GCM key
  const aesKey = await window.crypto.subtle.importKey(
    "raw",
    encSeed,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );

  // Publicly linkable anonymous Vault ID (SHA-256 of authSeed)
  const vaultIdDigest = await window.crypto.subtle.digest("SHA-256", authSeed);
  const vaultId = toBase64Url(vaultIdDigest).slice(0, 32);

  return {
    vaultId,
    aesKey,
    verifierSecret: toBase64Url(authSeed.buffer),
  };
}

/**
 * Signs a single-use server nonce using HMAC-SHA256 in RAM.
 */
export async function signChallengeNonce(
  verifierSecret: string,
  nonce: string,
): Promise<string> {
  const rawKey = fromBase64Url(verifierSecret);
  const hmacKey = await window.crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await window.crypto.subtle.sign(
    "HMAC",
    hmacKey,
    new TextEncoder().encode(nonce),
  );

  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
