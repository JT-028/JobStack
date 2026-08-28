export const ROLES = {
  user: "user",
  admin: "admin",
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS: Record<AppRole, string> = {
  user: "Job hunter",
  admin: "Admin",
};

export function parseRoles(role: string | null | undefined): string[] {
  if (!role) return [ROLES.user];
  return role
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function hasRole(role: string | null | undefined, target: AppRole) {
  return parseRoles(role).includes(target);
}

export function isAdminRole(role: string | null | undefined) {
  return hasRole(role, ROLES.admin);
}

export function getAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
