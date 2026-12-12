// src/app/api/timestamp/route.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { NO_CACHE_HEADERS } from "@/lib/storage/blindStore";

// Set a dedicated signing secret in .env.local (TIMESTAMP_SIGNING_SECRET)
const SIGNING_SECRET =
  process.env.TIMESTAMP_SIGNING_SECRET ||
  "dev-timestamp-attestation-secret-change-in-prod";

export async function POST(req: NextRequest) {
  try {
    const { sha256Hex } = await req.json();

    // Validate strict 64-char SHA-256 hex string (ensures no plaintext or PII is sent)
    if (typeof sha256Hex !== "string" || !/^[a-f0-9]{64}$/i.test(sha256Hex)) {
      return NextResponse.json(
        { error: "Invalid SHA-256 digest" },
        { status: 400, headers: NO_CACHE_HEADERS },
      );
    }

    const attestedAt = new Date().toISOString();
    const payload = `${sha256Hex.toLowerCase()}|${attestedAt}`;

    // Cryptographic attestation proof (can be paired with an RFC 3161 TSA call in production)
    const serverAttestation = crypto
      .createHmac("sha256", SIGNING_SECRET)
      .update(payload)
      .digest("hex");

    const receipt = {
      version: "1.0",
      sha256: sha256Hex.toLowerCase(),
      attestedAt,
      serverAttestation,
    };

    return NextResponse.json({ receipt }, { headers: NO_CACHE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Timestamp failed" },
      { status: 500, headers: NO_CACHE_HEADERS },
    );
  }
}
