// src/app/api/vault/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  blindVaultDb,
  NO_CACHE_HEADERS,
  verifyAndConsumeNonce,
} from "@/lib/storage/blindStore";

export async function POST(req: NextRequest) {
  try {
    const { action, vaultId, signature, verifierSecret, encryptedBlob } =
      await req.json();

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

    const existing = await blindVaultDb.get(vaultId);

    if (action === "CREATE") {
      if (existing) {
        return NextResponse.json(
          { error: "Already exists" },
          { status: 409, headers: NO_CACHE_HEADERS },
        );
      }
      await blindVaultDb.set(vaultId, {
        verifierSecret,
        encryptedBlob: typeof encryptedBlob === "string" ? encryptedBlob : "",
      });
      return NextResponse.json({ ok: true }, { headers: NO_CACHE_HEADERS });
    }

    if (action === "READ") {
      if (!existing || existing.verifierSecret !== verifierSecret) {
        return NextResponse.json(
          { error: "Not found" },
          { status: 404, headers: NO_CACHE_HEADERS },
        );
      }
      return NextResponse.json(
        { encryptedBlob: existing.encryptedBlob },
        { headers: NO_CACHE_HEADERS },
      );
    }

    if (action === "UPDATE") {
      if (!existing || existing.verifierSecret !== verifierSecret) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401, headers: NO_CACHE_HEADERS },
        );
      }
      await blindVaultDb.set(vaultId, {
        verifierSecret,
        encryptedBlob: typeof encryptedBlob === "string" ? encryptedBlob : "",
      });
      return NextResponse.json({ ok: true }, { headers: NO_CACHE_HEADERS });
    }

    return NextResponse.json(
      { error: "Invalid action" },
      { status: 400, headers: NO_CACHE_HEADERS },
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: NO_CACHE_HEADERS },
    );
  }
}
