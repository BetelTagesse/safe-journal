// src/components/onboarding/HiddenSetupModal.tsx
"use client";

import React, { useState } from "react";
import {
  deriveVaultSession,
  signChallengeNonce,
  VaultSession,
} from "@/lib/crypto/keyDerivation";
import { encryptVaultJson } from "@/lib/crypto/vaultCipher";
import MemoryRehearsalGrid from "./MemoryRehearsalGrid";

const SAFE_WORDS = [
  "blue",
  "coffee",
  "river",
  "stone",
  "mango",
  "cloud",
  "lantern",
  "garden",
  "silver",
  "breeze",
  "cedar",
  "honey",
  "pebble",
  "sunset",
  "basket",
  "window",
  "orange",
  "forest",
  "candle",
  "bridge",
  "meadow",
  "ribbon",
  "copper",
  "harbor",
];

function generateFourWords(): string[] {
  const rand = new Uint32Array(4);
  window.crypto.getRandomValues(rand);
  const chosen: string[] = [];
  for (let i = 0; i < 4; i++) {
    let idx = rand[i] % SAFE_WORDS.length;
    while (chosen.includes(SAFE_WORDS[idx])) {
      idx = (idx + 1) % SAFE_WORDS.length;
    }
    chosen.push(SAFE_WORDS[idx]);
  }
  return chosen;
}

interface HiddenSetupModalProps {
  onVaultCreated: (session: VaultSession) => void;
  onCancelToDecoy: () => void;
  onQuickExit: () => void;
}

export default function HiddenSetupModal({
  onVaultCreated,
  onCancelToDecoy,
  onQuickExit,
}: HiddenSetupModalProps) {
  const [step, setStep] = useState<"MEMORIZE" | "REHEARSE" | "CREATING">(
    "MEMORIZE",
  );
  const [phrase, setPhrase] = useState<string[]>(() => generateFourWords());
  const [statusError, setStatusError] = useState("");

  const handleFinalizeVault = async () => {
    setStep("CREATING");
    setStatusError("");

    try {
      const joinedPhrase = phrase.join("-");
      const session = await deriveVaultSession(joinedPhrase);

      // 1. Request single-use challenge nonce
      const challengeRes = await fetch("/api/auth/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vaultId: session.vaultId }),
      });
      if (!challengeRes.ok) throw new Error("Challenge failed");
      const { nonce } = await challengeRes.json();

      // 2. Sign nonce & encrypt initial empty timeline []
      const signature = await signChallengeNonce(session.verifierSecret, nonce);
      const initialEncryptedBlob = await encryptVaultJson(session.aesKey, []);

      // 3. Register anonymous VaultID on blind backend
      const createRes = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE",
          vaultId: session.vaultId,
          signature,
          verifierSecret: session.verifierSecret,
          encryptedBlob: initialEncryptedBlob,
        }),
      });

      if (!createRes.ok) throw new Error("Vault creation failed");

      // 4. Wipe plaintext phrase array from RAM before entering vault
      setPhrase([]);
      onVaultCreated(session);
    } catch {
      setStatusError("Could not initialize private space. Please try again.");
      setStep("MEMORIZE");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col justify-between">
      <header className="flex justify-between items-center max-w-md mx-auto w-full">
        <button
          type="button"
          onClick={onCancelToDecoy}
          className="text-xs text-slate-400 hover:text-slate-200"
        >
          ← Back to Notes
        </button>
        <button
          type="button"
          onClick={onQuickExit}
          className="rounded bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white"
        >
          Quick Exit (ESC)
        </button>
      </header>

      <main className="max-w-md mx-auto w-full my-auto">
        {step === "MEMORIZE" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-xl font-semibold text-white">
                Create Your 4-Word Key
              </h1>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                No name, email, or account is saved. Picture a short story
                connecting these 4 words in order.{" "}
                <strong>Do not write them down or take a screenshot.</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
              {phrase.map((word, index) => (
                <div
                  key={word}
                  className="flex items-center gap-2.5 rounded-lg bg-slate-800 px-3 py-2.5"
                >
                  <span className="font-mono text-xs text-emerald-400">
                    {index + 1}.
                  </span>
                  <span className="font-medium tracking-wide text-white">
                    {word}
                  </span>
                </div>
              ))}
            </div>

            {statusError && (
              <p className="text-sm text-rose-400">{statusError}</p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPhrase(generateFourWords())}
                className="flex-1 rounded-lg border border-slate-700 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-900"
              >
                New Words
              </button>
              <button
                type="button"
                onClick={() => setStep("REHEARSE")}
                className="flex-1 rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-500"
              >
                Practice Memory →
              </button>
            </div>
          </div>
        )}

        {step === "REHEARSE" && (
          <MemoryRehearsalGrid
            targetPhrase={phrase}
            wordPool={SAFE_WORDS}
            onSuccess={handleFinalizeVault}
            onResetToView={() => setStep("MEMORIZE")}
          />
        )}

        {step === "CREATING" && (
          <div className="text-center space-y-3 py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent mx-auto" />
            <p className="text-sm text-slate-300">
              Generating encryption keys in memory...
            </p>
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-slate-500 max-w-md mx-auto">
        Tip: Use a Private / Incognito browser tab when possible so this
        site&apos;s address is not stored in browser history.
      </footer>
    </div>
  );
}
