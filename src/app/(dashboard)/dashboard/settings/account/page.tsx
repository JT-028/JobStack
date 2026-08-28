"use client";

import { AccountForm } from "@/components/settings/account-form";
import { ContentSection } from "@/components/settings/content-section";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";

export default function AccountSettingsPage() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <ContentSection
      title="Account"
      description="Update your profile picture, display name, and password."
    >
      {isPending || !session?.user ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : (
        <AccountForm
          user={{
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
            image: session.user.image ?? null,
            role: (session.user as { role?: string | null }).role,
          }}
        />
      )}
    </ContentSection>
  );
}
