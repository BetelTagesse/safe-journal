// src/app/api/vault/media/route.ts
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  blindMediaDb,
  NO_CACHE_HEADERS,
  verifyAndConsumeNonce,
} from "@/lib/storage/blindStore";

export async function POST(req: NextRequest) {
  try {
    const vaultId = req.headers.get("x-vault-id") || "";
    const signature = req.headers.get("x-signature") || "";
    const verifierSecret = req.headers.get("x-verifier-secret") || "";

    if (!vaultId || !signature || !verifierSecret) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: NO_CACHE_HEADERS },
      );
    }

    if (!(await verifyAndConsumeNonce(vaultId, signature, verifierSecret))) {
      return NextResponse.json(
        { error: "Invalid challenge" },
        { status: 401, headers: NO_CACHE_HEADERS },
      );
    }

    const arrayBuffer = await req.arrayBuffer();
    if (arrayBuffer.byteLength === 0) {
      return NextResponse.json(
        { error: "Empty payload" },
        { status: 400, headers: NO_CACHE_HEADERS },
      );
    }

    const mediaId = crypto.randomUUID();
    await blindMediaDb.set(mediaId, {
      vaultId,
      bytes: new Uint8Array(arrayBuffer),
    });

    return NextResponse.json({ mediaId }, { headers: NO_CACHE_HEADERS });
  } catch (err) {
    console.error("Media upload S3 error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500, headers: NO_CACHE_HEADERS },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const mediaId = req.nextUrl.searchParams.get("id") || "";
    const vaultId = req.headers.get("x-vault-id") || "";

    if (!mediaId || !vaultId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: NO_CACHE_HEADERS },
      );
    }

    const record = await blindMediaDb.get(mediaId);
    if (!record || record.vaultId !== vaultId) {
      return NextResponse.json(
        { error: "Not found" },
        { status: 404, headers: NO_CACHE_HEADERS },
      );
    }

    return new NextResponse(Buffer.from(record.bytes), {
      status: 200,
      headers: {
        ...NO_CACHE_HEADERS,
        "Content-Type": "application/octet-stream",
      },
    });
  } catch (err) {
    console.error("Media download S3 error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Download failed" },
      { status: 500, headers: NO_CACHE_HEADERS },
    );
  }
}
