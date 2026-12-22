// src/components/shell/ZeroFootprintShell.tsx
"use client";

import React, { useCallback } from "react";
import {
  deriveVaultSession,
  signChallengeNonce,
} from "@/lib/crypto/keyDerivation";
import { decryptVaultJson } from "@/lib/crypto/vaultCipher";
import { useObjectUrls } from "@/hooks/useObjectUrls";
import { useVolatileSession, EvidenceEntry } from "@/hooks/useVolatileSession";
import DecoyCoverApp from "./DecoyCoverApp";
import HiddenSetupModal from "@/components/onboarding/HiddenSetupModal";
import VaultWorkspace from "@/components/vault/VaultWorkspace";

export default function ZeroFootprintShell() {
  const { createTrackedUrl, revokeAllUrls } = useObjectUrls();
  const {
    mode,
    setMode,
    session,
    setSession,
    entries,
    setEntries,
    lockToDecoy,
    quickExit,
  } = useVolatileSession(revokeAllUrls);

  const handleAttemptUnlock = useCallback(
    async (phrase: string): Promise<boolean> => {
      try {
        const derived = await deriveVaultSession(phrase);

        // 1. Request single-use challenge nonce
        const challengeRes = await fetch("/api/auth/challenge", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultId: derived.vaultId }),
        });
        if (!challengeRes.ok) return false;
        const { nonce } = await challengeRes.json();

        // 2. Sign nonce & fetch latest encrypted vault manifest
        const signature = await signChallengeNonce(
          derived.verifierSecret,
          nonce,
        );
        const vaultRes = await fetch("/api/vault", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "READ",
            vaultId: derived.vaultId,
            signature,
            verifierSecret: derived.verifierSecret,
          }),
        });
        if (!vaultRes.ok) return false;

        const { encryptedBlob } = await vaultRes.json();
        const decryptedEntries = encryptedBlob
          ? await decryptVaultJson<EvidenceEntry[]>(
              derived.aesKey,
              encryptedBlob,
            )
          : [];

        setSession(derived);
        setEntries(decryptedEntries);
        setMode("VAULT");
        return true;
      } catch {
        return false;
      }
    },
    [setEntries, setMode, setSession],
  );

  if (mode === "ONBOARDING") {
    return (
      <HiddenSetupModal
        onVaultCreated={(newSession) => {
          setSession(newSession);
          setEntries([]);
          setMode("VAULT");
        }}
        onCancelToDecoy={lockToDecoy}
        onQuickExit={quickExit}
      />
    );
  }

  if (mode === "VAULT" && session) {
    return (
      <VaultWorkspace
        session={session}
        entries={entries}
        onEntriesUpdated={setEntries}
        createTrackedUrl={createTrackedUrl}
        onLockToDecoy={lockToDecoy}
        onQuickExit={quickExit}
      />
    );
  }

  return (
    <DecoyCoverApp
      onTriggerSetup={() => setMode("ONBOARDING")}
      onAttemptUnlock={handleAttemptUnlock}
    />
  );
}
