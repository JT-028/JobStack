"use client";

import { AuthFieldBox, AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Enter a valid email");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) {
        setError(result.error.message ?? "Unable to send reset email");
        return;
      }
      setMessage(
        "If that account exists, we sent a password reset link. Check your inbox (and spam folder).",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We’ll send a reset link if that email exists."
      sideTitle={
        <>
          Locked out?
          <br />
          We’ll get you back
        </>
      }
      sideEyebrow="Secure recovery"
      sideDescription="Request a reset link and pick up your job search where you left off."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthFieldBox
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          disabled={submitting}
        />

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="mt-4 h-12 w-full rounded-[10px] text-base font-medium"
        >
          {submitting ? "Sending…" : "Send reset link"}
        </Button>

        <p className="pt-2 text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
