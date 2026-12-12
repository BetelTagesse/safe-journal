// src/lib/media/audioScrubber.ts
import { computeSha256Hex, ScrubbedMedia } from "./exifScrubber";

export async function scrubAudioMetadata(file: File): Promise<ScrubbedMedia> {
  const rawBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(rawBuffer);
  let startOffset = 0;
  let endOffset = bytes.length;

  // Strip ID3v2 header ("ID3")
  if (
    bytes.length >= 10 &&
    bytes[0] === 0x49 &&
    bytes[1] === 0x44 &&
    bytes[2] === 0x33
  ) {
    const tagSize =
      ((bytes[6] & 0x7f) << 21) |
      ((bytes[7] & 0x7f) << 14) |
      ((bytes[8] & 0x7f) << 7) |
      (bytes[9] & 0x7f);
    startOffset = Math.min(10 + tagSize, bytes.length);
  }

  // Strip ID3v1 footer ("TAG", last 128 bytes)
  if (
    endOffset - startOffset > 128 &&
    bytes[endOffset - 128] === 0x54 &&
    bytes[endOffset - 127] === 0x41 &&
    bytes[endOffset - 126] === 0x47
  ) {
    endOffset -= 128;
  }

  const cleanBuffer = rawBuffer.slice(startOffset, endOffset);
  const sha256Hex = await computeSha256Hex(cleanBuffer);

  return {
    cleanBuffer,
    mimeType: file.type || "audio/webm",
    sha256Hex,
  };
}
