"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isValidHex } from "@/lib/theme/apply-theme";
import type { CustomTheme } from "@/lib/theme/presets";

const COLOR_FIELDS: {
  key: keyof Pick<CustomTheme, "primary" | "accent" | "background" | "foreground">;
  label: string;
  hint: string;
}[] = [
  { key: "primary", label: "Primary", hint: "Buttons, links, active nav" },
  { key: "accent", label: "Accent", hint: "Soft surfaces and chips" },
  { key: "background", label: "Background", hint: "Page canvas" },
  { key: "foreground", label: "Foreground", hint: "Main text" },
];

const DEFAULT_DRAFT: Omit<CustomTheme, "id"> = {
  name: "My theme",
  primary: "#2563eb",
  accent: "#dbeafe",
  background: "#f8fafc",
  foreground: "#0f172a",
};

type Props = {
  initial?: CustomTheme | null;
  onCancel: () => void;
  onSave: (theme: CustomTheme) => void | Promise<void>;
};

export function CustomThemeEditor({ initial, onCancel, onSave }: Props) {
  const [name, setName] = useState(initial?.name ?? DEFAULT_DRAFT.name);
  const [colors, setColors] = useState({
    primary: initial?.primary ?? DEFAULT_DRAFT.primary,
    accent: initial?.accent ?? DEFAULT_DRAFT.accent,
    background: initial?.background ?? DEFAULT_DRAFT.background,
    foreground: initial?.foreground ?? DEFAULT_DRAFT.foreground,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!initial) return;
    setName(initial.name);
    setColors({
      primary: initial.primary,
      accent: initial.accent,
      background: initial.background,
      foreground: initial.foreground,
    });
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required");
      return;
    }
    for (const field of COLOR_FIELDS) {
      if (!isValidHex(colors[field.key])) {
        setError(`Invalid ${field.label.toLowerCase()} color. Use #RRGGBB.`);
        return;
      }
    }
    setPending(true);
    try {
      await onSave({
        id: initial?.id ?? crypto.randomUUID(),
        name: trimmed,
        ...colors,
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

      <div className="grid gap-3 sm:grid-cols-2">
        {COLOR_FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`custom-${field.key}`} className="text-xs">
              {field.label}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                aria-label={`${field.label} color picker`}
                value={isValidHex(colors[field.key]) ? colors[field.key] : "#000000"}
                onChange={(e) =>
                  setColors((c) => ({ ...c, [field.key]: e.target.value }))
                }
                className="h-9 w-12 cursor-pointer p-1"
              />
              <Input
                id={`custom-${field.key}`}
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
          style={{ background: colors.primary, color: "#fff" }}
        >
          Aa
        </div>
        <div className="min-w-0 text-sm">
          <p className="font-medium">{name.trim() || "Preview"}</p>
          <p className="text-xs opacity-80">Live preview of your core colors</p>
        </div>
        <span
          className="ms-auto rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{ background: colors.accent, color: colors.foreground }}
        >
          Accent
        </span>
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
