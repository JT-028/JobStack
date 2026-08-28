"use client";

import { AuthFieldBox, AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

const MIN_PASSWORD = 8;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (password.length < MIN_PASSWORD) {
      setError(`Password must be at least ${MIN_PASSWORD} characters`);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    const token = searchParams.get("token") ?? "";
    if (!token) {
      setError("Reset link is missing or invalid. Request a new one.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (result.error) {
        setError(result.error.message ?? "Unable to reset password");
        return;
      }
      router.push("/login");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle={`Use at least ${MIN_PASSWORD} characters.`}
      sideTitle={
        <>
          Fresh start,
          <br />
          same search
        </>
      }
      sideEyebrow="Almost there"
      sideDescription="Set a new password and jump back into tracking applications."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthFieldBox
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          disabled={submitting}
        />
        <AuthFieldBox
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          disabled={submitting}
        />

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="mt-4 h-12 w-full rounded-[10px] text-base font-medium"
        >
          {submitting ? "Saving…" : "Update password"}
        </Button>

        <p className="pt-2 text-center text-sm text-muted-foreground">
          <Link
            href="/forgot-password"
            className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Request a new reset link
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
          Loading…
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
