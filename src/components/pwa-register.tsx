"use client";

import { useEffect } from "react";

/** Registers the installable PWA service worker in production (and locally when enabled). */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    const enableInDev = process.env.NEXT_PUBLIC_ENABLE_SW === "true";
    if (process.env.NODE_ENV !== "production" && !enableInDev) return;

    void navigator.serviceWorker.register("/sw.js").catch((err) => {
      console.error("[pwa] service worker registration failed", err);
    });
  }, []);

  return null;
}
