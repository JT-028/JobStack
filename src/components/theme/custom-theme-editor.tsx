"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isValidHex } from "@/lib/theme/apply-theme";
import {
  DEFAULT_CUSTOM_PALETTES,
  normalizeCustomTheme,
  type CustomTheme,
  type ModePalette,
} from "@/lib/theme/presets";
import { cn } from "@/lib/utils";

const COLOR_FIELDS: {
  key: keyof ModePalette;
  label: string;
  hint: string;
}[] = [
  { key: "primary", label: "Primary", hint: "Buttons, links, active nav" },
  { key: "accent", label: "Accent", hint: "Soft surfaces and chips" },
  { key: "background", label: "Background", hint: "Page canvas" },
  { key: "foreground", label: "Foreground", hint: "Main text" },
];

type ModeKey = "light" | "dark";

type Props = {
  initial?: CustomTheme | null;
  onCancel: () => void;
  onSave: (theme: CustomTheme) => void | Promise<void>;
};

function draftFromInitial(initial?: CustomTheme | null) {
  if (!initial) {
    return {
      name: "My theme",
      light: { ...DEFAULT_CUSTOM_PALETTES.light },
      dark: { ...DEFAULT_CUSTOM_PALETTES.dark },
    };
  }
  const normalized = normalizeCustomTheme(initial) ?? {
    ...initial,
    light: initial.light,
    dark: initial.dark,
  };
  return {
    name: normalized.name,
    light: { ...normalized.light },
    dark: { ...normalized.dark },
  };
}

export function CustomThemeEditor({ initial, onCancel, onSave }: Props) {
  const seed = draftFromInitial(initial);
  const [name, setName] = useState(seed.name);
  const [light, setLight] = useState<ModePalette>(seed.light);
  const [dark, setDark] = useState<ModePalette>(seed.dark);
  const [mode, setMode] = useState<ModeKey>("light");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const next = draftFromInitial(initial);
    setName(next.name);
    setLight(next.light);
    setDark(next.dark);
    setMode("light");
  }, [initial]);

  const colors = mode === "light" ? light : dark;
  const setColors = mode === "light" ? setLight : setDark;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required");
      return;
    }
    for (const palette of [light, dark]) {
      for (const field of COLOR_FIELDS) {
        if (!isValidHex(palette[field.key])) {
          setError(
            `Invalid ${field.label.toLowerCase()} color in ${palette === light ? "light" : "dark"} mode. Use #RRGGBB.`,
          );
          return;
        }
      }
    }
    setPending(true);
    try {
      await onSave({
        id: initial?.id ?? crypto.randomUUID(),
        name: trimmed,
        light,
        dark,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-4">
      <div className="space-y-1.5">
        <Label htmlFor="custom-theme-name" className="text-xs">
          Theme name
        </Label>
        <Input
          id="custom-theme-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          className="h-9"
        />
      </div>

      <div
        className="inline-flex rounded-lg border p-0.5"
        role="tablist"
        aria-label="Edit light or dark palette"
      >
        {(["light", "dark"] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              mode === key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => setMode(key)}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {COLOR_FIELDS.map((field) => (
          <div key={`${mode}-${field.key}`} className="space-y-1.5">
            <Label htmlFor={`custom-${mode}-${field.key}`} className="text-xs">
              {field.label}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                aria-label={`${mode} ${field.label} color picker`}
                value={isValidHex(colors[field.key]) ? colors[field.key] : "#000000"}
                onChange={(e) =>
                  setColors((c) => ({ ...c, [field.key]: e.target.value }))
                }
                className="h-9 w-12 cursor-pointer p-1"
              />
              <Input
                id={`custom-${mode}-${field.key}`}
                value={colors[field.key]}
                onChange={(e) => {
                  const raw = e.target.value.startsWith("#")
                    ? e.target.value
                    : `#${e.target.value}`;
                  setColors((c) => ({ ...c, [field.key]: raw }));
                }}
                className="h-9 font-mono text-xs"
                spellCheck={false}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">{field.hint}</p>
          </div>
        ))}
      </div>

      <div
        className="flex items-center gap-3 rounded-md border p-3"
        style={{ background: colors.background, color: colors.foreground }}
      >
        <div
          className="flex size-10 items-center justify-center rounded-md text-xs font-semibold"
          style={{
            background: colors.primary,
            color: "#fff",
          }}
        >
          Aa
        </div>
        <div className="min-w-0 text-sm">
          <p className="font-medium">{name.trim() || "Preview"}</p>
          <p className="text-xs opacity-80 capitalize">{mode} mode preview</p>
        </div>
        <span
          className="ms-auto rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{ background: colors.accent, color: colors.foreground }}
        >
          Accent
        </span>
      </div>

      <div className="flex gap-2">
        <span
          className="h-2 flex-1 rounded-full border"
          style={{ background: light.background }}
          title="Light background"
        />
        <span
          className="h-2 flex-1 rounded-full border"
          style={{ background: dark.background }}
          title="Dark background"
        />
      </div>

      {error ? (
        <p className="text-xs font-medium text-destructive">{error}</p>
      ) : null}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Saving…" : initial ? "Save changes" : "Create theme"}
        </Button>
      </div>
    </form>
  );
}
