"use client";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { loginSchema } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const googleEnabled = Boolean(process.env.NEXT_PUBLIC_GOOGLE_ENABLED);
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to continue tracking your search.">
      <div className="space-y-4" role="form">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" aria-invalid={!!form.formState.errors.email} {...form.register("email")} />
          {form.formState.errors.email ? (
            <p className="text-sm text-primary">{form.formState.errors.email.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            aria-invalid={!!form.formState.errors.password}
            {...form.register("password")}
          />
          {form.formState.errors.password ? (
            <p className="text-sm text-primary">{form.formState.errors.password.message}</p>
          ) : null}
        </div>
        {error ? <p className="text-sm text-primary">{error}</p> : null}
        <Button
          type="button"
          className="w-full"
          disabled={form.formState.isSubmitting}
          onClick={form.handleSubmit(async (values) => {
            setError(null);
            const result = await authClient.signIn.email({
              email: values.email,
              password: values.password,
            });
            if (result.error) {
              setError(result.error.message ?? "Unable to sign in");
              return;
            }
            router.push(searchParams.get("next") || "/dashboard/board");
            router.refresh();
          })}
        >
          Continue
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() =>
            authClient.signIn.social({
              provider: "google",
              callbackURL: searchParams.get("next") || "/dashboard/board",
            })
          }
        >
          Continue with Google
        </Button>
        {!googleEnabled ? (
          <p className="text-center text-xs text-ash">
            Google sign-in needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local.
          </p>
        ) : null}
        <p className="text-center text-sm text-ash">
          Need an account?{" "}
          <Link href="/register" className="text-ink underline">
            Register
          </Link>
        </p>
        <p className="text-center text-sm text-ash">
          <Link href="/forgot-password" className="underline">
            Forgot password
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
