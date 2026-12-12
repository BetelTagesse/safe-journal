// src/lib/media/exifScrubber.ts

export interface ScrubbedMedia {
  cleanBuffer: ArrayBuffer;
  mimeType: string;
  sha256Hex: string;
}

export async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function scrubImageMetadata(
  file: File,
  maxDimension = 1920,
): Promise<ScrubbedMedia> {
  const bitmap = await createImageBitmap(file);

  let { width, height } = bitmap;
  if (width > maxDimension || height > maxDimension) {
    const scale = maxDimension / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const cleanBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Failed to encode clean image")),
      "image/jpeg",
      0.88,
    );
  });

  // Immediately clear canvas memory
  ctx.clearRect(0, 0, width, height);
  canvas.width = 0;
  canvas.height = 0;

  const cleanBuffer = await cleanBlob.arrayBuffer();
  const sha256Hex = await computeSha256Hex(cleanBuffer);

  return {
    cleanBuffer,
    mimeType: "image/jpeg",
    sha256Hex,
  };
}
