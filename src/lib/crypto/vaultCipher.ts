// src/lib/crypto/vaultCipher.ts
import { toBase64Url, fromBase64Url } from "./keyDerivation";

/**
 * Encrypts structured JSON data (journal entries, timestamp receipts) into a Base64URL string.
 */
export async function encryptVaultJson(
  aesKey: CryptoKey,
  data: unknown,
): Promise<string> {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(data));

  const ciphertext = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    encoded,
  );

  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.length);

  return toBase64Url(combined.buffer);
}

/**
 * Decrypts a Base64URL string back into typed JSON data in RAM.
 */
export async function decryptVaultJson<T>(
  aesKey: CryptoKey,
  blobBase64: string,
): Promise<T> {
  const combined = fromBase64Url(blobBase64);
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);

  const plainBuffer = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    aesKey,
    ciphertext,
  );

  return JSON.parse(new TextDecoder().decode(plainBuffer)) as T;
}

/**
 * Encrypts a scrubbed binary ArrayBuffer (image/audio) into [12-byte IV + Ciphertext].
 */
export async function encryptBinaryBlob(
  aesKey: CryptoKey,
  plainBuffer: ArrayBuffer,
): Promise<Uint8Array> {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    plainBuffer,
  );

  const output = new Uint8Array(iv.length + ciphertext.byteLength);
  output.set(iv, 0);
  output.set(new Uint8Array(ciphertext), iv.length);
  return output;
}

/**
 * Decrypts binary ciphertext back into an ArrayBuffer.
 */
export async function decryptBinaryBlob(
  aesKey: CryptoKey,
  encryptedBytes: ArrayBuffer,
): Promise<ArrayBuffer> {
  const view = new Uint8Array(encryptedBytes);
  const iv = view.slice(0, 12);
  const ciphertext = view.slice(12);

  return window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    aesKey,
    ciphertext,
  );
}
