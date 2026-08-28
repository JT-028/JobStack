"use client";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  return (
    <AuthCard title="Reset your password" subtitle="We’ll send a reset link if that email exists.">
      <div className="flex flex-col gap-4" role="form">
        <FieldGroup>
          <Field data-invalid={!!form.formState.errors.email || undefined}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" aria-invalid={!!form.formState.errors.email} {...form.register("email")} />
            <FieldError>{form.formState.errors.email?.message}</FieldError>
          </Field>
        </FieldGroup>
        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
        <Button
          type="button"
          className="w-full"
          disabled={form.formState.isSubmitting}
          onClick={form.handleSubmit(async (values) => {
            const result = await authClient.requestPasswordReset({
              email: values.email,
              redirectTo: `${window.location.origin}/reset-password`,
            });
            if (result.error) {
              setMessage(result.error.message ?? "Unable to send reset email");
              return;
            }
            setMessage(
              "If that account exists, we sent a password reset link. Check your inbox (and spam folder).",
            );
          })}
        >
          Continue
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
