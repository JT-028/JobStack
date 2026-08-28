"use client";

import { ApplicationDialog } from "@/components/forms/ApplicationDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { BarChart3, LayoutGrid, Menu, Plus, Settings, Table2, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/dashboard/board", label: "Board", icon: LayoutGrid },
  { href: "/dashboard/table", label: "Table", icon: Table2 },
  { href: "/dashboard/stats", label: "Stats", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; image?: string | null };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  async function signOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-surface-soft lg:flex">
      <aside className="hidden w-60 shrink-0 border-r border-hairline bg-canvas lg:flex lg:flex-col">
        <div className="px-5 py-6 text-lg font-semibold text-ink">Job Logs Tracker</div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-r-2xl px-3 text-sm",
                  active
                    ? "border-l-[3px] border-primary bg-surface-card text-ink"
                    : "border-l-[3px] border-transparent text-body hover:bg-surface-card",
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-hairline p-4">
          <div className="flex items-center gap-3">
            <Avatar>
              {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
              <AvatarFallback>{user.name.slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{user.name}</p>
              <p className="truncate text-xs text-ash">{user.email}</p>
            </div>
          </div>
          <Button type="button" variant="ghost" className="mt-3 w-full" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-hairline bg-canvas px-4 lg:hidden">
          <span className="font-semibold text-ink">Job Logs Tracker</span>
          <Button type="button" size="icon" variant="ghost" onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </header>

        {mobileOpen ? (
          <div className="border-b border-hairline bg-canvas px-3 py-3 lg:hidden">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-2xl px-3 text-sm text-body"
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
            <Button type="button" variant="ghost" className="w-full" onClick={signOut}>
              Sign out
            </Button>
          </div>
        ) : null}

        <main className="section-gap flex-1 px-4 pb-24 lg:px-8">{children}</main>

        <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-hairline bg-canvas lg:hidden">
          {NAV.slice(0, 3).map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-xs",
                  active ? "text-primary" : "text-ash",
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="flex min-h-14 flex-col items-center justify-center text-xs text-ash"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-white">
              <Plus className="size-5" />
            </span>
          </button>
        </nav>
      </div>

      <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
