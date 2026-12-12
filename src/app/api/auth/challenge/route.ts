// src/app/api/auth/challenge/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  issueChallengeNonce,
  NO_CACHE_HEADERS,
} from "@/lib/storage/blindStore";

export async function POST(req: NextRequest) {
  try {
    const { vaultId } = await req.json();

    if (!vaultId || typeof vaultId !== "string" || vaultId.length !== 32) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400, headers: NO_CACHE_HEADERS },
      );
    }

    const nonce = await issueChallengeNonce(vaultId);
    return NextResponse.json({ nonce }, { headers: NO_CACHE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Bad request" },
      { status: 400, headers: NO_CACHE_HEADERS },
    );
  }
}
