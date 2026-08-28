"use client";

import { NavUser } from "@/components/layout/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { JobStackLogo } from "@/components/brand/jobstack-logo";
import { isAdminRole } from "@/lib/roles";
import { BarChart3, LayoutGrid, Settings, Table2, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  title: string;
  icon: typeof LayoutGrid;
  matchPrefix?: string;
};

const NAV: NavItem[] = [
  { href: "/dashboard/board", title: "Board", icon: LayoutGrid },
  { href: "/dashboard/table", title: "Table", icon: Table2 },
  { href: "/dashboard/stats", title: "Stats", icon: BarChart3 },
  {
    href: "/dashboard/settings/account",
    title: "Settings",
    icon: Settings,
    matchPrefix: "/dashboard/settings",
  },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard/admin/users", title: "Users", icon: Users },
];

export function AppSidebar({
  user,
}: {
  user: { name: string; email: string; image?: string | null; role?: string | null };
}) {
  const pathname = usePathname();
  const admin = isAdminRole(user.role);
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard/board" onClick={closeMobile}>
                <div className="flex aspect-square size-8 items-center justify-center overflow-hidden">
                  <JobStackLogo size={28} />
                </div>
                <div className="grid flex-1 text-start text-sm leading-tight">
                  <span className="truncate font-semibold">JobStack</span>
                  <span className="truncate text-xs">Application tracker</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            {NAV.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.matchPrefix ?? item.href)}
                  tooltip={item.title}
                >
                  <Link href={item.href} onClick={closeMobile}>
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        {admin ? (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarMenu>
              {ADMIN_NAV.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.title}
                  >
                    <Link href={item.href} onClick={closeMobile}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ) : null}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
