// src/hooks/useVolatileSession.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import { VaultSession } from "@/lib/crypto/keyDerivation";

export type AppMode = "DECOY" | "ONBOARDING" | "VAULT";

export interface EvidenceEntry {
  id: string;
  createdAt: string;
  title: string;
  note: string;
  mediaId?: string;
  mediaMime?: string;
  sha256Proof?: string;
  timestampReceipt?: string;
}

export function useVolatileSession(onBeforeWipe?: () => void) {
  const [mode, setMode] = useState<AppMode>("DECOY");
  const [session, setSession] = useState<VaultSession | null>(null);
  const [entries, setEntries] = useState<EvidenceEntry[]>([]);

  // Soft lock: wipes keys & reverts to Decoy UI (used on app switch / idle)
  const lockToDecoy = useCallback(() => {
    onBeforeWipe?.();
    setSession(null);
    setEntries([]);
    setMode("DECOY");
  }, [onBeforeWipe]);

  // Hard panic exit: wipes RAM + overwrites browser history entry
  const quickExit = useCallback(() => {
    lockToDecoy();
    window.location.replace("https://weather.com");
  }, [lockToDecoy]);

  // Auto-lock when tab/app goes into background (protects OS app-switcher screenshots)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && mode !== "DECOY") {
        lockToDecoy();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mode !== "DECOY") {
        quickExit();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mode, lockToDecoy, quickExit]);

  return {
    mode,
    setMode,
    session,
    setSession,
    entries,
    setEntries,
    lockToDecoy,
    quickExit,
  };
}
