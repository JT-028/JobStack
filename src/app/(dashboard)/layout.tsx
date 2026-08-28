import { AppShell } from "@/components/layout/AppShell";
import { auth } from "@/lib/auth";
import { getSession, requireUser } from "@/lib/session";
import { normalizeAvatarUrl } from "@/lib/utils";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const user = await requireUser();
  if (!user) {
    await auth.api.signOut({ headers: await headers() });
    redirect("/login");
  }

  return (
    <AppShell
      user={{
        name: user.name,
        email: user.email,
        image: normalizeAvatarUrl(user.image),
        role: user.role,
      }}
    >
      {children}
    </AppShell>
  );
}
