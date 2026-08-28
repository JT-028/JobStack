"use client";

import { JobStackLogo } from "@/components/brand/jobstack-logo";
import AuthSectionOne from "@/components/ui/auth-section-1";
import { authClient } from "@/lib/auth-client";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useMemo } from "react";

type AuthExperienceProps = {
  initialMode: "signin" | "signup";
};

function AuthExperienceInner({ initialMode }: AuthExperienceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(
    () => safeRedirectPath(searchParams.get("next")),
    [searchParams],
  );

  const handleSuccess = useCallback(() => {
    router.push(nextPath);
    router.refresh();
  }, [nextPath, router]);

  return (
    <AuthSectionOne
      initialMode={initialMode}
      brandName="JobStack"
      logo={<JobStackLogo size={28} light className="drop-shadow-sm" />}
      onSignIn={async ({ email, password }) => {
        const result = await authClient.signIn.email({ email, password });
        if (result.error) {
          const status = result.error.status;
          const code = String(
            (result.error as { code?: string }).code ?? "",
          ).toUpperCase();
          const message = (result.error.message ?? "").toLowerCase();
          const needsVerification =
            status === 403 ||
            code === "EMAIL_NOT_VERIFIED" ||
            message.includes("verify") ||
            message.includes("verification");
          if (needsVerification) {
            return {
              error: "Please verify your email before signing in.",
              needsVerification: true,
              email,
            };
          }
          return { error: result.error.message ?? "Unable to sign in." };
        }
        return { error: null };
      }}
      onSignUp={async ({ name, email, password }) => {
        const callbackURL =
          typeof window !== "undefined"
            ? `${window.location.origin}${nextPath}`
            : nextPath;
        const result = await authClient.signUp.email({
          name,
          email,
          password,
          callbackURL,
        });
        if (result.error) {
          return { error: result.error.message ?? "Unable to create account." };
        }
        return { error: null, needsVerification: true, email };
      }}
      onResendVerification={async (email) => {
        const callbackURL =
          typeof window !== "undefined"
            ? `${window.location.origin}${nextPath}`
            : nextPath;
        const result = await authClient.sendVerificationEmail({
          email,
          callbackURL,
        });
        return { error: result.error?.message ?? null };
      }}
      onGoogle={() => {
        void authClient.signIn.social({
          provider: "google",
          callbackURL: nextPath,
        });
      }}
      onSuccess={handleSuccess}
      onNeedsVerification={(email) => {
        const params = new URLSearchParams();
        if (email) params.set("email", email);
        router.push(`/verify-email?${params.toString()}`);
      }}
    />
  );
}

export function AuthExperience({ initialMode }: AuthExperienceProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
          Loading…
        </div>
      }
    >
      <AuthExperienceInner initialMode={initialMode} />
    </Suspense>
  );
}
