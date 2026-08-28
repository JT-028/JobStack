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
              <div className="ms-auto flex min-w-0 items-center gap-1.5 sm:gap-2">
                {showAddApplication ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setDialogOpen(true)}
                    aria-label="Add application"
                    className="shrink-0"
                  >
                    <Plus data-icon="inline-start" />
                    <span className="hidden sm:inline">Add application</span>
                  </Button>
                ) : null}
                <Search />
                <CoolThemeToggle size="sm" className="hidden sm:inline-flex" />
                <ConfigDrawer />
                <ProfileDropdown user={liveUser} />
              </div>
            </Header>
            <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-x-hidden px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-0 sm:px-4 sm:pb-6">
              {children}
            </div>
          </SidebarInset>
          <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
        </SidebarProvider>
      </SearchProvider>
    </AppThemeProvider>
  );
}
