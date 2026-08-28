"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GrainGradient } from "@paper-design/shaders-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

export type AuthMode = "signin" | "signup";

export type AuthActionResult = {
  error?: string | null;
  needsVerification?: boolean;
  email?: string;
};

export type AuthSectionOneProps = {
  logo?: ReactNode;
  brandName?: string;
  initialMode?: AuthMode;
  onSignIn: (values: { email: string; password: string }) => Promise<AuthActionResult>;
  onSignUp: (values: {
    name: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  onResendVerification?: (email: string) => Promise<{ error?: string | null }>;
  onGoogle?: () => void;
  onSuccess?: (mode: AuthMode) => void;
  onNeedsVerification?: (email: string) => void;
};

const MIN_PASSWORD = 8;

const panelCopy = {
  signin: {
    title: "Welcome back",
    subtitle: "Sign in to keep stacking your applications.",
    submit: "Sign in",
    sideTitle: (
      <>
        Pick up
        <br />
        where you left off
      </>
    ),
  },
  signup: {
    title: "Create an account",
    subtitle: "Track applications, interviews, and offers in one place.",
    submit: "Create account",
    sideTitle: (
      <>
        Think fast,
        <br />
        apply faster
      </>
    ),
  },
} as const;

export default function AuthSectionOne({
  logo,
  brandName = "JobStack",
  initialMode = "signin",
  onSignIn,
  onSignUp,
  onResendVerification,
  onGoogle,
  onSuccess,
  onNeedsVerification,
}: AuthSectionOneProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(
    null,
  );

  const copy = panelCopy[mode];

  useEffect(() => {
    setMode(initialMode);
    setPassword("");
    setConfirmPassword("");
    setError(null);
    setInfo(null);
    setPendingVerificationEmail(null);
  }, [initialMode]);

  const syncUrl = (nextMode: AuthMode) => {
    const path = nextMode === "signin" ? "/login" : "/register";
    if (typeof window !== "undefined" && window.location.pathname !== path) {
      window.history.replaceState(null, "", path);
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode || submitting) return;
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");
    setError(null);
    setInfo(null);
    setPendingVerificationEmail(null);
    syncUrl(nextMode);
  };

  const handleResend = async () => {
    const target = pendingVerificationEmail || email;
    if (!target || !onResendVerification) return;
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      const result = await onResendVerification(target);
      if (result.error) {
        setError(result.error);
        return;
      }
      setInfo("Verification email sent. Check your inbox (and spam folder).");
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setInfo(null);

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Enter a valid email");
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setError(`Password must be at least ${MIN_PASSWORD} characters`);
      return;
    }
    if (mode === "signup") {
      if (!name.trim()) {
        setError("Name is required");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        return;
      }
    }

    setSubmitting(true);
    try {
      const result =
        mode === "signin"
          ? await onSignIn({ email, password })
          : await onSignUp({ name: name.trim(), email, password });

      if (result.needsVerification) {
        const verifiedEmail = result.email || email;
        setPendingVerificationEmail(verifiedEmail);
        if (mode === "signup" && onNeedsVerification) {
          onNeedsVerification(verifiedEmail);
          return;
        }
        if (result.error) setError(result.error);
        else setInfo("Please verify your email before signing in.");
        return;
      }

      if (result.error) {
        setError(result.error);
        return;
      }
      onSuccess?.(mode);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-svh bg-background p-3 text-foreground antialiased">
      <div className="grid min-h-[calc(100svh-1.5rem)] gap-6 lg:grid-cols-[0.94fr_1.06fr]">
        {/* Form panel */}
        <div className="flex min-h-[640px] items-start rounded-xl border border-border bg-card px-6 py-10 sm:px-10 lg:min-h-0 lg:px-14 lg:py-20 xl:px-20">
          <div className="mx-auto w-full max-w-[560px]">
            <div className="mb-8 flex items-center gap-2.5 lg:hidden">
              {logo}
              <span className="text-base font-semibold tracking-tight">{brandName}</span>
            </div>

            <div
              className="relative mb-8 grid grid-cols-2 rounded-lg border border-border bg-muted/40 p-1"
              role="tablist"
              aria-label="Authentication mode"
            >
              <motion.div
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-md bg-background shadow-sm"
                initial={false}
                animate={{ left: mode === "signin" ? 4 : "50%" }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
              {(["signin", "signup"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => switchMode(value)}
                  className={cn(
                    "relative z-10 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    mode === value ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {value === "signin" ? "Sign in" : "Sign up"}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${mode}-heading`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                <h1 className="text-3xl font-medium tracking-[-0.04em] sm:text-4xl lg:text-[42px] lg:leading-[1.05]">
                  {copy.title}
                </h1>
                <p className="mt-3 text-base leading-snug text-muted-foreground sm:text-lg lg:text-xl">
                  {copy.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            {onGoogle ? (
              <div className="mt-10">
                <SocialButton
                  icon={<GoogleIcon />}
                  label={mode === "signin" ? "Continue with Google" : "Sign up with Google"}
                  onClick={onGoogle}
                  disabled={submitting}
                />
              </div>
            ) : null}

            <div className="my-8 flex items-center gap-4 text-sm font-medium text-muted-foreground">
              <div className="h-px flex-1 bg-border" />
              <span>or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="space-y-4"
                >
                  {mode === "signup" ? (
                    <FieldBox
                      label="Name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={setName}
                      disabled={submitting}
                    />
                  ) : null}

                  <FieldBox
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={setEmail}
                    disabled={submitting}
                  />

                  <FieldBox
                    label="Password"
                    type="password"
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    value={password}
                    onChange={setPassword}
                    disabled={submitting}
                  />

                  {mode === "signup" ? (
                    <FieldBox
                      label="Confirm password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      disabled={submitting}
                    />
                  ) : null}
                </motion.div>
              </AnimatePresence>

              {mode === "signin" ? (
                <div className="flex justify-end pt-1">
                  <Link
                    href="/forgot-password"
                    className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              ) : (
                <p className="pt-1 text-sm leading-5 text-muted-foreground">
                  By creating an account, you agree to keep your application data private to your
                  JobStack workspace.
                </p>
              )}

              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              {info ? <p className="text-sm text-muted-foreground">{info}</p> : null}

              {pendingVerificationEmail && onResendVerification ? (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={resending || submitting}
                  onClick={() => void handleResend()}
                  className="mt-2 h-11 w-full rounded-[10px] text-sm font-medium"
                >
                  {resending ? "Sending…" : "Resend verification email"}
                </Button>
              ) : null}

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="mt-4 h-12 w-full rounded-[10px] text-base font-medium"
              >
                {submitting ? "Please wait…" : copy.submit}
              </Button>
            </form>
          </div>
        </div>

        {/* Visual panel — desktop/tablet split only; keeps the form uncluttered on phones */}
        <div className="relative hidden min-h-0 overflow-hidden rounded-xl bg-black p-8 text-white lg:flex lg:p-12">
          <GrainGradient
            speed={1}
            scale={1}
            rotation={0}
            offsetX={0}
            offsetY={0}
            softness={0.5}
            intensity={0.5}
            noise={0.25}
            shape="corners"
            frame={2854.5}
            colors={["#FFFFFF", "#FC7819", "#FC7819", "#FFFFFF"]}
            colorBack="#00000000"
            className="absolute inset-0 bg-black"
          />

          <div className="relative z-10 flex h-full w-full flex-col justify-between">
            <div className="hidden items-center gap-2.5 lg:flex">
              {logo}
              <span className="text-base font-semibold tracking-tight text-white">{brandName}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.h2
                key={`${mode}-side`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="max-w-[620px] pt-8 text-5xl font-medium tracking-[-0.05em] text-white sm:text-6xl lg:pt-10 lg:text-[64px] lg:leading-[0.98] xl:text-[70px]"
              >
                {copy.sideTitle}
              </motion.h2>
            </AnimatePresence>

            <div className="mb-0 inline-flex max-w-full flex-col gap-2 rounded-[10px] border border-white/25 px-5 py-4 text-base font-medium text-white/85 backdrop-blur-sm xl:mb-24 xl:px-6 xl:text-lg">
              <span className="text-white">Job search, organized</span>
              <span className="text-sm font-normal text-white/70 xl:text-base">
                Board, table, and stats for every application you track.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SocialButton({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled}
      onClick={onClick}
      className="h-11 w-full justify-center gap-2 rounded-[10px] text-sm font-medium sm:text-base"
    >
      <span className="shrink-0">{icon}</span>
      <span className="whitespace-nowrap">{label}</span>
    </Button>
  );
}

function FieldBox({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  disabled?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const showLabel = !focused && value.length === 0;

  return (
    <label className="flex h-14 items-center justify-between gap-4 rounded-[10px] border border-border bg-background px-5 text-base leading-none transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 xl:text-lg">
      <input
        type={type}
        value={value}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-label={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 truncate bg-transparent text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-50"
        placeholder={focused ? label : ""}
      />
      {showLabel ? <span className="shrink-0 text-foreground">{label}</span> : null}
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
        fill="#EB4335"
      />
    </svg>
  );
}
