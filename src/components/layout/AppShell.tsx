"use client";

import { ApplicationDialog } from "@/components/forms/ApplicationDialog";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Header } from "@/components/layout/header";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

const TITLES: Record<string, string> = {
  "/dashboard/board": "Board",
  "/dashboard/table": "Table",
  "/dashboard/stats": "Stats",
  "/dashboard/settings": "Settings",
  "/dashboard/admin/users": "Users",
};

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; image?: string | null; role?: string | null };
}) {
  const pathname = usePathname();
  const [dialogOpen, setDialogOpen] = useState(false);
  const title =
    TITLES[pathname] ??
    (pathname.startsWith("/dashboard/admin") ? "Admin" : "Dashboard");

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <Header>
          <h1 className="text-sm font-medium">{title}</h1>
          <div className="ms-auto flex items-center gap-2">
            {pathname !== "/dashboard/board" ? (
              <Button type="button" size="sm" onClick={() => setDialogOpen(true)}>
                <Plus data-icon="inline-start" />
                Add application
              </Button>
            ) : null}
            <ModeToggle />
          </div>
        </Header>
        <div className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-0">{children}</div>
      </SidebarInset>
      <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </SidebarProvider>
  );
}
