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

      // 2. Sign nonce & encrypt initial empty timeline
      const signature = await signChallengeNonce(session.verifierSecret, nonce);

      const initialEncryptedBlob = await encryptVaultJson(session.aesKey, []);

      // 3. Register anonymous VaultID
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

      // 4. Clear phrase from React state before entering vault
      setPhrase([]);
      onVaultCreated(session);
    } catch {
      setStatusError("Could not initialize private space. Please try again.");
      setStep("MEMORIZE");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-800 px-5 py-6 sm:px-8 flex flex-col justify-between">
      {/* Header */}
      <header className="flex justify-between items-center max-w-md mx-auto w-full">
        <button
          type="button"
          onClick={onCancelToDecoy}
          className="text-sm font-medium text-stone-500 hover:text-[#9a3412] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] rounded-md"
        >
          ← Back to Notes
        </button>

        <button
          type="button"
          onClick={onQuickExit}
          className="rounded-lg bg-[#9a3412] hover:bg-[#7c2d12] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] focus-visible:ring-offset-2"
        >
          Quick Exit (ESC)
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto w-full my-auto py-12">
        {step === "MEMORIZE" && (
          <div className="space-y-6">
            {/* Heading */}
            <div className="space-y-2">
              <div className="inline-flex items-center rounded-full bg-[#9a3412]/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#9a3412]">
                PRIVATE VAULT SETUP
              </div>

              <h1 className="text-2xl sm:text-3xl font-serif font-semibold tracking-tight text-stone-900">
                Create Your 4-Word Key
              </h1>

              <p className="text-sm text-stone-600 leading-relaxed">
                No name, email, or account is saved. Picture a short story
                connecting these 4 words in order.{" "}
                <strong className="text-stone-800">
                  Do not write them down or take a screenshot.
                </strong>
              </p>
            </div>

            {/* Word Cards */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E9DED2] bg-white p-4 shadow-sm">
              {phrase.map((word, index) => (
                <div
                  key={word}
                  className="flex items-center gap-3 rounded-xl border border-[#F0E8DF] bg-[#FAF8F5] px-3 py-4 transition-colors hover:border-[#d6a58b]"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#9a3412]/10 font-mono text-xs font-semibold text-[#9a3412]">
                    {index + 1}
                  </span>

                  <span className="font-medium tracking-wide text-stone-800">
                    {word}
                  </span>
                </div>
              ))}
            </div>

            {/* Error Message */}
            {statusError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {statusError}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setPhrase(generateFourWords())}
                className="flex-1 rounded-xl border border-[#E9DED2] bg-white py-3 text-sm font-semibold text-stone-700 hover:bg-[#F5EFE8] hover:border-[#d6a58b] transition-all"
              >
                ↻ New Words
              </button>

              <button
                type="button"
                onClick={() => setStep("REHEARSE")}
                className="flex-1 rounded-xl bg-[#9a3412] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#7c2d12] hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] focus-visible:ring-offset-2"
              >
                Practice Memory →
              </button>
            </div>
          </div>
        )}

        {/* Memory Rehearsal */}
        {step === "REHEARSE" && (
          <MemoryRehearsalGrid
            targetPhrase={phrase}
            wordPool={SAFE_WORDS}
            onSuccess={handleFinalizeVault}
            onResetToView={() => setStep("MEMORIZE")}
          />
        )}

        {/* Creating Vault */}
        {step === "CREATING" && (
          <div className="text-center space-y-5 py-16 rounded-2xl border border-[#E9DED2] bg-white shadow-sm px-6">
            <div className="relative mx-auto h-12 w-12">
              <div className="absolute inset-0 rounded-full border-4 border-[#F0E8DF]" />
              <div className="absolute inset-0 animate-spin rounded-full border-4 border-[#9a3412] border-t-transparent" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-stone-900">
                Preparing Your Private Space
              </h2>

              <p className="text-sm text-stone-500 leading-relaxed">
                Generating encryption keys in memory...
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-stone-400 max-w-md mx-auto leading-relaxed">
        Tip: Use a Private / Incognito browser tab when possible so this
        site&apos;s address is not stored in browser history.
      </footer>
    </div>
  );
}
