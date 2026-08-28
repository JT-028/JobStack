import { z } from "zod";

export const userStatusSchema = z.union([z.literal("active"), z.literal("banned")]);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const userRoleSchema = z.union([z.literal("admin"), z.literal("user")]);
export type UserRole = z.infer<typeof userRoleSchema>;

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: userRoleSchema,
  status: userStatusSchema,
  banned: z.boolean(),
  banReason: z.string().nullable().optional(),
  createdAt: z.coerce.date(),
});

export type User = z.infer<typeof userSchema>;
