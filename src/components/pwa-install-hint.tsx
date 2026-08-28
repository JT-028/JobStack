"use client";

import { useEffect, useState } from "react";
import { Share, X } from "lucide-react";

import { Button } from "@/components/ui/button";

const DISMISS_KEY = "jlt-ios-install-hint-dismissed";

function isIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isWebkit = /WebKit/i.test(ua);
  const isChromeOrFirefoxOniOS = /CriOS|FxiOS|EdgiOS/i.test(ua);
  return isIOS && isWebkit && !isChromeOrFirefoxOniOS;
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari legacy
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

/**
 * iOS has no beforeinstallprompt — guide users to Share → Add to Home Screen.
 */
export function PwaInstallHint() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isIosSafari() || isStandalone()) return;
    if (window.localStorage.getItem(DISMISS_KEY) === "1") return;
    setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-lg">
        <div className="mt-0.5 rounded-md bg-primary/10 p-2 text-primary">
          <Share className="size-4" aria-hidden />
        </div>
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-medium">Install JobStack</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Tap <span className="font-medium text-foreground">Share</span>, then{" "}
            <span className="font-medium text-foreground">Add to Home Screen</span>{" "}
            for an app-like icon on your iPhone or iPad.
          </p>
        </div>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Dismiss install tip"
          onClick={() => {
            window.localStorage.setItem(DISMISS_KEY, "1");
            setVisible(false);
          }}
        >
          <X className="size-4" />
        </Button>
      </div>
    </div>
  );
}
