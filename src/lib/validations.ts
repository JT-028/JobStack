import { z } from "zod";
import { JOB_STATUSES } from "./statuses";

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color, e.g. #2563eb");

const httpUrl = z
  .string()
  .url("Enter a valid URL")
  .refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === "http:" || protocol === "https:";
    } catch {
      return false;
    }
  }, "URL must start with http:// or https://");

const optionalHttpUrl = z
  .union([httpUrl, z.literal("")])
  .optional();

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Company name is required").max(200),
    role: z.string().trim().min(1, "Role title is required").max(200),
    jobUrl: optionalHttpUrl,
    location: z.string().trim().max(200).optional(),
    status: z.enum(JOB_STATUSES).default("planning"),
    appliedAt: z
      .string()
      .optional()
      .refine(
        (value) =>
          value == null ||
          value === "" ||
          !Number.isNaN(Date.parse(value)),
        "Enter a valid date",
      ),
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
    currency: z.string().trim().max(8).default("AUD"),
    source: z.string().trim().max(80).optional(),
    customSource: z.string().trim().max(80).optional(),
    priority: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2),
    tagIds: z.array(z.uuid()).max(50).default([]),
    newTags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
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
  note: z.string().trim().max(500).optional(),
});

export const tagSchema = z.object({
  name: z.string().trim().min(1, "Tag name is required").max(40),
  color: hexColor.default("#e60023"),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required").max(100),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters").max(128),
    confirmPassword: z.string().min(8, "Confirm your password").max(128),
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
    password: z.string().min(8, "Password must be at least 8 characters").max(128),
    confirmPassword: z.string().min(8, "Confirm your password").max(128),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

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
