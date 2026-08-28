"use client";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { resetPasswordSchema } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  return (
    <AuthCard title="Choose a new password" subtitle="Use at least 8 characters.">
      <div className="flex flex-col gap-4" role="form">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input id="password" type="password" {...form.register("password")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <Input id="confirmPassword" type="password" {...form.register("confirmPassword")} />
          </Field>
        </FieldGroup>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button
          type="button"
          className="w-full"
          onClick={form.handleSubmit(async (values) => {
            const token = searchParams.get("token") ?? "";
            const result = await authClient.resetPassword({
              newPassword: values.password,
              token,
            });
            if (result.error) {
              setError(result.error.message ?? "Unable to reset password");
              return;
            }
            router.push("/login");
          })}
        >
          Continue
        </Button>
      </div>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
