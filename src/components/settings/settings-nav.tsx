"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Archive, Palette, Tags, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type SettingsNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const SETTINGS_NAV: SettingsNavItem[] = [
  {
    title: "Account",
    href: "/dashboard/settings/account",
    icon: User,
  },
  {
    title: "Appearance",
    href: "/dashboard/settings/appearance",
    icon: Palette,
  },
  {
    title: "Tags",
    href: "/dashboard/settings/tags",
    icon: Tags,
  },
  {
    title: "Archived",
    href: "/dashboard/settings/archived",
    icon: Archive,
  },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Settings sub-nav (shadcn-admin / dean_office pattern):
 * mobile = select, desktop = vertical link list.
 */
export function SettingsNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const active =
    SETTINGS_NAV.find((item) => isActive(pathname, item.href))?.href ??
    "/dashboard/settings/account";

  return (
    <>
      <div className="md:hidden">
        <Select value={active} onValueChange={(href) => router.push(href)}>
          <SelectTrigger className="h-11 w-full">
            <SelectValue placeholder="Settings section" />
          </SelectTrigger>
          <SelectContent position="popper" className="w-[var(--radix-select-trigger-width)]">
            {SETTINGS_NAV.map((item) => (
              <SelectItem key={item.href} value={item.href}>
                {item.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <nav
        className={cn("hidden flex-col space-y-1 md:flex", className)}
        aria-label="Settings"
      >
        {SETTINGS_NAV.map((item) => {
          const Icon = item.icon;
          const activeItem = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "h-9 justify-start gap-2 px-3",
                activeItem
                  ? "bg-muted font-medium text-foreground hover:bg-muted"
                  : "text-muted-foreground hover:bg-transparent hover:underline",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.title}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
