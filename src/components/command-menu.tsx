"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  LayoutDashboard,
  LayoutGrid,
  Table2,
  BarChart3,
  Settings,
  Users,
  Laptop,
  Moon,
  Sun,
} from "lucide-react"
import { useTheme } from "next-themes"

import { useSearch } from "@/context/search-provider"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { ScrollArea } from "@/components/ui/scroll-area"

const navItems = [
  { title: "Board", url: "/dashboard/board", icon: LayoutGrid },
  { title: "Table", url: "/dashboard/table", icon: Table2 },
  { title: "Stats", url: "/dashboard/stats", icon: BarChart3 },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
  { title: "Users", url: "/dashboard/admin/users", icon: Users },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
]

export function CommandMenu() {
  const router = useRouter()
  const { setTheme } = useTheme()
  const { open, setOpen } = useSearch()

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      setOpen(false)
      command()
    },
    [setOpen]
  )

  return (
    <CommandDialog modal open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <ScrollArea className="h-72 pe-1">
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            {navItems.map((navItem) => (
              <CommandItem
                key={navItem.url}
                value={navItem.title}
                onSelect={() => {
                  runCommand(() => router.push(navItem.url))
                }}
              >
                <div className="flex size-4 items-center justify-center">
                  <ArrowRight className="size-2 text-muted-foreground/80" />
                </div>
                <navItem.icon />
                {navItem.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Theme">
            <CommandItem onSelect={() => runCommand(() => setTheme("light"))}>
              <Sun /> <span>Light</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => setTheme("dark"))}>
              <Moon className="scale-90" />
              <span>Dark</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => setTheme("system"))}>
              <Laptop />
              <span>System</span>
            </CommandItem>
          </CommandGroup>
        </ScrollArea>
      </CommandList>
    </CommandDialog>
  )
}
