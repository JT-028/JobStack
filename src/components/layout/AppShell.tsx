"use client";

import { ApplicationDialog } from "@/components/forms/ApplicationDialog";
import { ConfigDrawer } from "@/components/config-drawer";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Header } from "@/components/layout/header";
import { ProfileDropdown } from "@/components/profile-dropdown";
import { Search } from "@/components/search";
import { CoolThemeToggle } from "@/components/lightswind/cool-theme-toggle";
import { AppThemeProvider } from "@/components/theme/app-theme-provider";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SearchProvider } from "@/context/search-provider";
import { authClient } from "@/lib/auth-client";
import type { AppearancePrefs } from "@/lib/theme/appearance";
import { normalizeAvatarUrl } from "@/lib/utils";
import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

export function AppShell({
  children,
  user,
  appearance,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; image?: string | null; role?: string | null };
  /** Server-loaded appearance so the account theme applies immediately */
  appearance: AppearancePrefs;
}) {
  const pathname = usePathname();
  const [dialogOpen, setDialogOpen] = useState(false);
  // Prefer live client session so avatar/name updates without a full page refresh
  // after authClient.updateUser (e.g. profile photo upload).
  const { data: session } = authClient.useSession();
  const liveUser = useMemo(() => {
    const sessionUser = session?.user;
    const rawImage =
      sessionUser && "image" in sessionUser
        ? ((sessionUser.image as string | null | undefined) ?? null)
        : (user.image ?? null);
    return {
      name: sessionUser?.name ?? user.name,
      email: sessionUser?.email ?? user.email,
      image: normalizeAvatarUrl(rawImage),
      role:
        (sessionUser as { role?: string | null } | undefined)?.role ?? user.role,
    };
  }, [session?.user, user.email, user.image, user.name, user.role]);

  const showAddApplication =
    pathname.startsWith("/dashboard/table") || pathname.startsWith("/dashboard/stats");

  return (
    <AppThemeProvider initial={appearance}>
      <SearchProvider>
        <SidebarProvider>
          <AppSidebar user={liveUser} />
          <SidebarInset>
            <Header fixed>
              <div className="ms-auto flex items-center gap-2">
                {showAddApplication ? (
                  <Button type="button" size="sm" onClick={() => setDialogOpen(true)}>
                    <Plus data-icon="inline-start" />
                    Add application
                  </Button>
                ) : null}
                <Search />
                <CoolThemeToggle size="sm" />
                <ConfigDrawer />
                <ProfileDropdown user={liveUser} />
              </div>
            </Header>
            <div className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-0">{children}</div>
          </SidebarInset>
          <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
        </SidebarProvider>
      </SearchProvider>
    </AppThemeProvider>
  );
}
