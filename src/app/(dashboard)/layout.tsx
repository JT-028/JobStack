import { AppShell } from "@/components/layout/AppShell";
import { AppearanceBootScript } from "@/components/theme/appearance-boot-script";
import { auth } from "@/lib/auth";
import { getSession, requireUser } from "@/lib/session";
import {
  getOrCreateAppearance,
  toBootPayload,
} from "@/lib/theme/appearance";
import { normalizeAvatarUrl } from "@/lib/utils";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) {
    // Clear stale cookies so guest-only routes (login/register) do not loop.
    await auth.api.signOut({ headers: await headers() }).catch(() => undefined);
    redirect("/login");
  }

  const user = await requireUser();
  if (!user) {
    await auth.api.signOut({ headers: await headers() });
    redirect("/login");
  }

  const appearance = await getOrCreateAppearance(user.id);

  return (
    <>
      <AppearanceBootScript payload={toBootPayload(appearance)} />
      <AppShell
        user={{
          name: user.name,
          email: user.email,
          image: normalizeAvatarUrl(user.image),
          role: user.role,
        }}
        appearance={appearance}
      >
        {children}
      </AppShell>
    </>
  );
}
