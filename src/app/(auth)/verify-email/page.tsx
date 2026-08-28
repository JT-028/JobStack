"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email")?.trim() || "";
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const callbackURL = useMemo(() => {
    if (typeof window === "undefined") return "/dashboard/board";
    return `${window.location.origin}/dashboard/board`;
  }, []);

  const handleResend = async () => {
    if (!email) {
      setStatus("error");
      setMessage("Add your email on the sign-up page, then try again.");
      return;
    }
    setStatus("sending");
    setMessage(null);
    const result = await authClient.sendVerificationEmail({
      email,
      callbackURL,
    });
    if (result.error) {
      setStatus("error");
      setMessage(result.error.message ?? "Unable to resend verification email.");
      return;
    }
    setStatus("sent");
    setMessage("Verification email sent. Check your inbox (and spam folder).");
  };

  return (
    <section className="flex min-h-svh items-center justify-center bg-background p-6 text-foreground">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2.5">
          {/* Circle raster reads clearly on light and dark auth cards */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/icon-192.png"
            alt="JobStack"
            width={28}
            height={28}
            className="size-7 rounded-md object-contain"
          />
          <span className="text-base font-semibold tracking-tight">JobStack</span>
        </div>
        <h1 className="text-2xl font-medium tracking-tight">Check your email</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {email ? (
            <>
              We sent a verification link to{" "}
              <span className="font-medium text-foreground">{email}</span>. Open it to
              confirm your address and finish creating your account.
            </>
          ) : (
            <>
              We sent a verification link to your inbox. Open it to confirm your
              address and finish creating your account.
            </>
          )}
        </p>
        {message ? (
          <p
            className={`mt-4 text-sm ${status === "error" ? "text-destructive" : "text-muted-foreground"}`}
          >
            {message}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3">
          <Button
            type="button"
            disabled={status === "sending" || !email}
            onClick={() => void handleResend()}
            className="w-full"
          >
            {status === "sending" ? "Sending…" : "Resend verification email"}
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">Back to sign in</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
          Loading…
        </div>
      }
    >
      <VerifyEmailInner />
    </Suspense>
  );
}
