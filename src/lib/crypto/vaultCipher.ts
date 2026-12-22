// src/lib/crypto/vaultCipher.ts
const IV_LENGTH = 12;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encrypts a JSON-serializable object (such as EvidenceEntry[]) with AES-256-GCM.
 */
export async function encryptVaultJson<T>(
  aesKey: CryptoKey,
  payload: T,
): Promise<string> {
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoded = new TextEncoder().encode(JSON.stringify(payload));

  const ciphertext = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    encoded,
  );

  const combined = new Uint8Array(IV_LENGTH + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), IV_LENGTH);

  return bytesToBase64(combined);
}

/**
 * Decrypts a Base64 AES-256-GCM string back into typed JSON.
 */
export async function decryptVaultJson<T>(
  aesKey: CryptoKey,
  encryptedBase64: string,
): Promise<T> {
  const combined = base64ToBytes(encryptedBase64);
  const iv = combined.slice(0, IV_LENGTH);
  const ciphertext = combined.slice(IV_LENGTH);

  const plainBuffer = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    aesKey,
    ciphertext,
  );

  const decoded = new TextDecoder("utf-8").decode(plainBuffer);
  return JSON.parse(decoded) as T;
}

/**
 * Encrypts raw binary media (scrubbed image/audio ArrayBuffer) with AES-256-GCM.
 */
export async function encryptBinaryBlob(
  aesKey: CryptoKey,
  plainBuffer: ArrayBuffer,
): Promise<ArrayBuffer> {
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const ciphertext = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    plainBuffer,
  );

  const combined = new Uint8Array(IV_LENGTH + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), IV_LENGTH);

  return combined.buffer;
}

/**
 * Decrypts an encrypted binary blob back into its original ArrayBuffer in RAM.
 */
export async function decryptBinaryBlob(
  aesKey: CryptoKey,
  encryptedBuffer: ArrayBuffer,
): Promise<ArrayBuffer> {
  const combined = new Uint8Array(encryptedBuffer);
  const iv = combined.slice(0, IV_LENGTH);
  const ciphertext = combined.slice(IV_LENGTH);

  return window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    aesKey,
    ciphertext,
  );
}
