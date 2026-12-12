// src/app/api/vault/media/route.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import {
  blindMediaDb,
  NO_CACHE_HEADERS,
  verifyAndConsumeNonce,
} from "@/lib/storage/blindStore";

const MAX_BLOB_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  try {
    const vaultId = req.headers.get("x-vault-id") || "";
    const signature = req.headers.get("x-signature") || "";
    const verifierSecret = req.headers.get("x-verifier-secret") || "";

    if (!(await verifyAndConsumeNonce(vaultId, signature, verifierSecret))) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: NO_CACHE_HEADERS },
      );
    }

    const arrayBuffer = await req.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (bytes.byteLength === 0 || bytes.byteLength > MAX_BLOB_BYTES) {
      return NextResponse.json(
        { error: "Invalid payload size" },
        { status: 413, headers: NO_CACHE_HEADERS },
      );
    }

    const mediaId = crypto.randomUUID();
    await blindMediaDb.set(mediaId, { vaultId, bytes });

    return NextResponse.json({ mediaId }, { headers: NO_CACHE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500, headers: NO_CACHE_HEADERS },
    );
  }
}

export async function GET(req: NextRequest) {
  const mediaId = req.nextUrl.searchParams.get("id") || "";
  const vaultId = req.headers.get("x-vault-id") || "";

  const record = await blindMediaDb.get(mediaId);
  if (!record || record.vaultId !== vaultId) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_CACHE_HEADERS },
    );
  }

  return new NextResponse(Buffer.from(record.bytes), {
    headers: {
      ...NO_CACHE_HEADERS,
      "Content-Type": "application/octet-stream",
    },
  });
}
