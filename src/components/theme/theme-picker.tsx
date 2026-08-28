"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";

import { CustomThemeEditor } from "@/components/theme/custom-theme-editor";
import { useAppTheme } from "@/components/theme/app-theme-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CustomTheme } from "@/lib/theme/presets";

type Props = {
  /** Compact layout for the gear drawer */
  compact?: boolean;
  /** Show link to full Appearance settings */
  showManageLink?: boolean;
};

export function ThemePicker({ compact = false, showManageLink = false }: Props) {
  const {
    ready,
    activeThemeId,
    customThemes,
    builtins,
    maxCustoms,
    setActiveThemeId,
    upsertCustomTheme,
    deleteCustomTheme,
    error,
  } = useAppTheme();

  const [editing, setEditing] = useState<CustomTheme | null | "new">(null);

  return (
    <div className={cn("space-y-6", !ready && "opacity-60")}>
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold">Built-in themes</h3>
          <p className="text-xs text-muted-foreground">
            Each theme includes its own light and dark colors.
          </p>
        </div>
        <div
          className={cn(
            "grid gap-2",
            compact ? "grid-cols-1" : "sm:grid-cols-2",
          )}
          role="radiogroup"
          aria-label="Built-in themes"
        >
          {builtins.map((preset) => {
            const selected = activeThemeId === preset.id;
            const swatches = preset.colors
              ? [
                  preset.colors.light.primary,
                  preset.colors.light.background,
                  preset.colors.dark.primary,
                  preset.colors.dark.background,
                ]
              : ["#0f172a", "#ffffff", "#e2e8f0", "#020817"];
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!ready}
                onClick={() => void setActiveThemeId(preset.id)}
                className={cn(
                  "flex flex-col gap-2 rounded-lg border p-3 text-left transition-colors outline-none",
                  "hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-card",
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-medium">{preset.name}</span>
                  {selected ? <Check className="size-3.5 text-primary" /> : null}
                </div>
                {!compact ? (
                  <span className="text-xs text-muted-foreground">
                    {preset.description}
                  </span>
                ) : null}
                <div className="flex gap-1">
                  {swatches.map((color, i) => (
                    <span
                      key={`${preset.id}-${i}`}
                      className="size-4 rounded-full border border-border"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">Custom themes</h3>
            <p className="text-xs text-muted-foreground">
              Save up to {maxCustoms} personal palettes ({customThemes.length}/
              {maxCustoms}).
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!ready || customThemes.length >= maxCustoms || editing !== null}
            onClick={() => setEditing("new")}
          >
            <Plus className="size-3.5" />
            New
          </Button>
        </div>

        {customThemes.length === 0 && editing === null ? (
          <p className="rounded-lg border border-dashed px-3 py-4 text-xs text-muted-foreground">
            No custom themes yet. Create one with light and dark color sets.
          </p>
        ) : (
          <div className="space-y-2" role="radiogroup" aria-label="Custom themes">
            {customThemes.map((theme) => {
              const selected = activeThemeId === theme.id;
              return (
                <div
                  key={theme.id}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border p-2.5",
                    selected
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-border",
                  )}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    onClick={() => void setActiveThemeId(theme.id)}
                  >
                    <span className="flex gap-0.5">
                      {[
                        theme.light.primary,
                        theme.light.background,
                        theme.dark.primary,
                        theme.dark.background,
                      ].map((c, i) => (
                        <span
                          key={`${theme.id}-s-${i}`}
                          className="size-3.5 rounded-full border border-border"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </span>
                    <span className="truncate text-sm font-medium">{theme.name}</span>
                    {selected ? <Check className="ms-auto size-3.5 shrink-0 text-primary" /> : null}
                  </button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Edit ${theme.name}`}
                    onClick={() => setEditing(theme)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${theme.name}`}
                    onClick={() => void deleteCustomTheme(theme.id)}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {editing !== null ? (
          <CustomThemeEditor
            initial={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSave={async (theme) => {
              await upsertCustomTheme(theme);
              setEditing(null);
            }}
          />
        ) : null}
      </section>

      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}

      {showManageLink ? (
        <p className="text-xs text-muted-foreground">
          Need more room?{" "}
          <Link
            href="/dashboard/settings/appearance"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Open Appearance settings
          </Link>
        </p>
      ) : null}
    </div>
  );
}
