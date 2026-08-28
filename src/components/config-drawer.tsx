"use client"

import { useEffect, useState } from "react"
import { Monitor, Moon, Settings, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { ThemePicker } from "@/components/theme/theme-picker"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const MODE_OPTIONS = [
  { value: "system" as const, label: "System", icon: Monitor },
  { value: "light" as const, label: "Light", icon: Sun },
  { value: "dark" as const, label: "Dark", icon: Moon },
]

export function ConfigDrawer() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Open theme settings"
          className="rounded-full"
        >
          <Settings aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader className="pb-0 text-start">
          <SheetTitle>Theme Settings</SheetTitle>
          <SheetDescription>
            Color mode, built-in palettes, and your custom themes.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-6 overflow-y-auto px-4 pb-6">
          <ColorModeConfig />
          <Separator />
          <ThemePicker compact showManageLink />
        </div>
      </SheetContent>
    </Sheet>
  )
}

function ColorModeConfig() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
    <div>
      <div className="mb-2 text-sm font-semibold text-muted-foreground">
        Color mode
      </div>
      <div
        className="grid w-full grid-cols-3 gap-2"
        role="radiogroup"
        aria-label="Select color mode"
      >
        {MODE_OPTIONS.map((item) => {
          const selected = mounted && theme === item.value
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={!mounted}
              onClick={() => setTheme(item.value)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-xs transition-colors outline-none",
                "hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/30",
                selected
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "border-border bg-card",
              )}
            >
              <item.icon className="size-4" aria-hidden="true" />
              {item.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
