"use client";

import { useEffect, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { ThemePicker } from "@/components/theme/theme-picker";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const MODE_OPTIONS = [
  {
    value: "light" as const,
    label: "Light",
    description: "Bright surfaces",
    icon: Sun,
  },
  {
    value: "dark" as const,
    label: "Dark",
    description: "Low-light UI",
    icon: Moon,
  },
  {
    value: "system" as const,
    label: "System",
    description: "Match device",
    icon: Monitor,
  },
];

export function AppearanceForm() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold">Color mode</h3>
          <p className="text-xs text-muted-foreground">
            Light, dark, or follow your device. Applies across the whole app.
          </p>
        </div>
        <div
          className="grid gap-2 sm:grid-cols-3"
          role="radiogroup"
          aria-label="Color mode"
        >
          {MODE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = mounted && theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!mounted}
                onClick={() => setTheme(opt.value)}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-colors outline-none",
                  "hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-card",
                  !mounted && "opacity-60",
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    {opt.label}
                  </span>
                  {selected && <Check className="h-3.5 w-3.5 text-primary" />}
                </div>
                <span className="text-xs text-muted-foreground">
                  {opt.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <Separator />

      <ThemePicker />
    </div>
  );
}
