"use client";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { registerSchema } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  return (
    <AuthCard title="Create your account" subtitle="Start logging applications in a few seconds.">
      <div className="space-y-4" role="form">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" aria-invalid={!!form.formState.errors.name} {...form.register("name")} />
          {form.formState.errors.name ? (
            <p className="text-sm text-primary">{form.formState.errors.name.message}</p>
          ) : null}
        </div>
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
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            type="password"
            aria-invalid={!!form.formState.errors.confirmPassword}
            {...form.register("confirmPassword")}
          />
          {form.formState.errors.confirmPassword ? (
            <p className="text-sm text-primary">{form.formState.errors.confirmPassword.message}</p>
          ) : null}
        </div>
        {error ? <p className="text-sm text-primary">{error}</p> : null}
        <Button
          type="button"
          className="w-full"
          disabled={form.formState.isSubmitting}
          onClick={form.handleSubmit(async (values) => {
            setError(null);
            const result = await authClient.signUp.email({
              name: values.name,
              email: values.email,
              password: values.password,
            });
            if (result.error) {
              setError(result.error.message ?? "Unable to register");
              return;
            }
            router.push("/dashboard/board");
            router.refresh();
          })}
        >
          Continue
        </Button>
        <p className="text-center text-sm text-ash">
          Already have an account?{" "}
          <Link href="/login" className="text-ink underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
