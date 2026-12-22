// src/lib/storage/blindStore.ts
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { Redis } from "@upstash/redis";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

export interface VaultRecord {
  verifierSecret: string;
  encryptedBlob: string;
}

export interface MediaRecord {
  vaultId: string;
  bytes: Uint8Array;
}

export const NO_CACHE_HEADERS = {
  "Cache-Control":
    "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

const useCloudRedis = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
);
const useCloudS3 = Boolean(
  process.env.S3_BUCKET &&
  process.env.S3_ACCESS_KEY_ID &&
  process.env.S3_SECRET_ACCESS_KEY,
);

const redis = useCloudRedis
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

const s3 = useCloudS3
  ? new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
    })
  : null;

// Local dev fallback folder (never commits to git; stores only opaque ciphertext)
const LOCAL_DEV_DIR = path.join(process.cwd(), ".blind-storage");

async function ensureLocalDir() {
  await fs.mkdir(path.join(LOCAL_DEV_DIR, "vaults"), { recursive: true });
  await fs.mkdir(path.join(LOCAL_DEV_DIR, "media"), { recursive: true });
  await fs.mkdir(path.join(LOCAL_DEV_DIR, "nonces"), { recursive: true });
}

/**
 * Issues a single-use 60-second challenge nonce.
 */
export async function issueChallengeNonce(vaultId: string): Promise<string> {
  const nonce = crypto.randomBytes(32).toString("base64url");

  if (redis) {
    // Native Redis 60s TTL self-destructs unused challenges automatically
    await redis.set(`nonce:${vaultId}`, nonce, { ex: 60 });
    return nonce;
  }

  await ensureLocalDir();
  await fs.writeFile(
    path.join(LOCAL_DEV_DIR, "nonces", `${vaultId}.json`),
    JSON.stringify({ nonce, expiresAt: Date.now() + 60_000 }),
  );
  return nonce;
}

/**
 * Verifies the client's HMAC signature and immediately burns the nonce.
 */
export async function verifyAndConsumeNonce(
  vaultId: string,
  signatureHex: string,
  verifierSecret: string,
): Promise<boolean> {
  let storedNonce: string | null = null;

  if (redis) {
    // Atomic GETDEL ensures single-use even under concurrent requests
    storedNonce = await redis.getdel<string>(`nonce:${vaultId}`);
  } else {
    const filePath = path.join(LOCAL_DEV_DIR, "nonces", `${vaultId}.json`);
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      await fs.unlink(filePath); // Burn immediately
      const parsed = JSON.parse(raw) as { nonce: string; expiresAt: number };
      if (parsed.expiresAt >= Date.now()) {
        storedNonce = parsed.nonce;
      }
    } catch {
      return false;
    }
  }

  if (!storedNonce) return false;

  try {
    const keyBuffer = Buffer.from(verifierSecret, "base64url");
    const expectedHex = crypto
      .createHmac("sha256", keyBuffer)
      .update(storedNonce)
      .digest("hex");

    const sigBuf = Buffer.from(signatureHex, "hex");
    const expBuf = Buffer.from(expectedHex, "hex");
    if (sigBuf.length !== expBuf.length) return false;

    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

// Replace blindVaultDb in src/lib/storage/blindStore.ts
export const blindVaultDb = {
  async get(vaultId: string): Promise<VaultRecord | undefined> {
    if (redis) {
      const raw = await redis.get<unknown>(`vault:${vaultId}`);
      if (!raw) return undefined;
      if (typeof raw === "string") {
        try {
          return JSON.parse(raw) as VaultRecord;
        } catch {
          return undefined;
        }
      }
      return raw as VaultRecord;
    }

    try {
      const raw = await fs.readFile(
        path.join(LOCAL_DEV_DIR, "vaults", `${vaultId}.json`),
        "utf-8",
      );
      return JSON.parse(raw) as VaultRecord;
    } catch {
      return undefined;
    }
  },

  async set(vaultId: string, record: VaultRecord): Promise<void> {
    if (redis) {
      await redis.set(`vault:${vaultId}`, JSON.stringify(record));
      return;
    }

    await ensureLocalDir();
    await fs.writeFile(
      path.join(LOCAL_DEV_DIR, "vaults", `${vaultId}.json`),
      JSON.stringify(record),
    );
  },
};

export const blindMediaDb = {
  async get(mediaId: string): Promise<MediaRecord | undefined> {
    if (s3) {
      try {
        const res = await s3.send(
          new GetObjectCommand({
            Bucket: process.env.S3_BUCKET!,
            Key: `blobs/${mediaId}`,
          }),
        );
        if (!res.Body) return undefined;
        const bytes = await res.Body.transformToByteArray();
        const vaultId = res.Metadata?.["vault-id"] || "";
        return { vaultId, bytes };
      } catch {
        return undefined;
      }
    }

    try {
      const metaRaw = await fs.readFile(
        path.join(LOCAL_DEV_DIR, "media", `${mediaId}.meta.json`),
        "utf-8",
      );
      const { vaultId } = JSON.parse(metaRaw) as { vaultId: string };
      const buffer = await fs.readFile(
        path.join(LOCAL_DEV_DIR, "media", `${mediaId}.bin`),
      );
      return { vaultId, bytes: new Uint8Array(buffer) };
    } catch {
      return undefined;
    }
  },

  async set(mediaId: string, record: MediaRecord): Promise<void> {
    if (s3) {
      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET!,
          Key: `blobs/${mediaId}`,
          Body: record.bytes,
          ContentType: "application/octet-stream",
          Metadata: {
            "vault-id": record.vaultId,
          },
        }),
      );
      return;
    }

    await ensureLocalDir();
    await fs.writeFile(
      path.join(LOCAL_DEV_DIR, "media", `${mediaId}.meta.json`),
      JSON.stringify({ vaultId: record.vaultId }),
    );
    await fs.writeFile(
      path.join(LOCAL_DEV_DIR, "media", `${mediaId}.bin`),
      Buffer.from(record.bytes),
    );
  },
};
