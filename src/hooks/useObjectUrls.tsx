// src/hooks/useObjectUrls.ts
"use client";

import { useRef, useCallback, useEffect } from "react";

export function useObjectUrls() {
  const urlsRef = useRef<Set<string>>(new Set());

  const createTrackedUrl = useCallback(
    (buffer: ArrayBuffer, mimeType: string): string => {
      const blob = new Blob([buffer], { type: mimeType });
      const url = URL.createObjectURL(blob);
      urlsRef.current.add(url);
      return url;
    },
    [],
  );

  const revokeAllUrls = useCallback(() => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current.clear();
  }, []);

  useEffect(() => {
    return () => revokeAllUrls();
  }, [revokeAllUrls]);

  return { createTrackedUrl, revokeAllUrls };
}
