"use client";

import { ApplicationDialog } from "@/components/forms/ApplicationDialog";
import { ConfigDrawer } from "@/components/config-drawer";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Header } from "@/components/layout/header";
import { TopNav } from "@/components/layout/top-nav";
import { ProfileDropdown } from "@/components/profile-dropdown";
import { Search } from "@/components/search";
import { ThemeSwitch } from "@/components/theme-switch";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SearchProvider } from "@/context/search-provider";
import { isAdminRole } from "@/lib/roles";
import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; image?: string | null; role?: string | null };
}) {
  const pathname = usePathname();
  const [dialogOpen, setDialogOpen] = useState(false);
  const admin = isAdminRole(user.role);

  const links = useMemo(() => {
    const base = [
      { title: "Board", href: "/dashboard/board" },
      { title: "Table", href: "/dashboard/table" },
      { title: "Stats", href: "/dashboard/stats" },
      { title: "Settings", href: "/dashboard/settings" },
    ];
    const withAdmin = admin
      ? [...base, { title: "Users", href: "/dashboard/admin/users" }]
      : base;
    return withAdmin.map((link) => ({
      ...link,
      isActive: pathname === link.href || pathname.startsWith(`${link.href}/`),
    }));
  }, [admin, pathname]);

  const showAddApplication =
    pathname.startsWith("/dashboard/table") || pathname.startsWith("/dashboard/stats");

  return (
    <SearchProvider>
      <SidebarProvider>
        <AppSidebar user={user} />
        <SidebarInset>
          <Header fixed>
            <TopNav links={links} className="me-auto" />
            <div className="ms-auto flex items-center gap-2">
              {showAddApplication ? (
                <Button type="button" size="sm" onClick={() => setDialogOpen(true)}>
                  <Plus data-icon="inline-start" />
                  Add application
                </Button>
              ) : null}
              <Search />
              <ThemeSwitch />
              <ConfigDrawer />
              <ProfileDropdown user={user} />
            </div>
          </Header>
          <div className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-0">{children}</div>
        </SidebarInset>
        <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      </SidebarProvider>
    </SearchProvider>
  );
}
