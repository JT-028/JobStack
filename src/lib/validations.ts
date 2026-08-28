import { z } from "zod";
import { JOB_STATUSES } from "./statuses";

export const applicationSchema = z
  .object({
    company: z.string().min(1, "Company name is required"),
    role: z.string().min(1, "Role title is required"),
    jobUrl: z.string().url("Enter a valid URL").or(z.literal("")).optional(),
    location: z.string().optional(),
    status: z.enum(JOB_STATUSES).default("planning"),
    appliedAt: z.string().optional(),
    salaryMin: z
      .union([z.number(), z.nan(), z.literal("")])
      .optional()
      .transform((value) =>
        value === "" || value == null || Number.isNaN(value) ? undefined : value,
      )
      .pipe(z.number().nonnegative().optional()),
    salaryMax: z
      .union([z.number(), z.nan(), z.literal("")])
      .optional()
      .transform((value) =>
        value === "" || value == null || Number.isNaN(value) ? undefined : value,
      )
      .pipe(z.number().nonnegative().optional()),
    currency: z.string().default("AUD"),
    source: z.string().optional(),
    customSource: z.string().optional(),
    priority: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2),
    tagIds: z.array(z.string()).default([]),
    newTags: z.array(z.string()).default([]),
    notes: z.string().max(2000, "Notes must be 2000 characters or fewer").optional(),
  })
  .refine(
    (value) =>
      value.salaryMin == null ||
      value.salaryMax == null ||
      value.salaryMin <= value.salaryMax,
    { message: "Minimum salary cannot exceed maximum", path: ["salaryMax"] },
  );

export const statusSchema = z.object({
  status: z.enum(JOB_STATUSES),
  sortOrder: z.number().int().optional(),
  note: z.string().optional(),
});

export const tagSchema = z.object({
  name: z.string().min(1, "Tag name is required").max(40),
  color: z.string().default("#e60023"),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color, e.g. #2563eb");

const modePaletteSchema = z.object({
  primary: hexColor,
  accent: hexColor,
  background: hexColor,
  foreground: hexColor,
});

/** Dual light/dark theme (current). */
const dualCustomThemeSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().min(1, "Name is required").max(40),
  light: modePaletteSchema,
  dark: modePaletteSchema,
});

/** Legacy flat theme — accepted then normalized server-side. */
const flatCustomThemeSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().min(1, "Name is required").max(40),
  primary: hexColor,
  accent: hexColor,
  background: hexColor,
  foreground: hexColor,
});

export const customThemeSchema = z.union([
  dualCustomThemeSchema,
  flatCustomThemeSchema,
]);

export const appearancePatchSchema = z
  .object({
    activeThemeId: z.string().min(1).max(64).optional(),
    customThemes: z.array(customThemeSchema).max(3).optional(),
  })
  .refine((value) => value.activeThemeId != null || value.customThemes != null, {
    message: "Provide activeThemeId and/or customThemes",
  });

export type ApplicationInput = z.infer<typeof applicationSchema>;
export type StatusInput = z.infer<typeof statusSchema>;
export type TagInput = z.infer<typeof tagSchema>;
export type CustomThemeInput = z.infer<typeof customThemeSchema>;
export type AppearancePatchInput = z.infer<typeof appearancePatchSchema>;
