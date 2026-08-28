import { headers } from "next/headers";
import { auth, promoteAdminEmails } from "./auth";
import { isAdminRole } from "./roles";

export async function getSession() {
  await promoteAdminEmails();
  return auth.api.getSession({ headers: await headers() });
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user) return null;

  const user = session.user as typeof session.user & {
    role?: string | null;
    banned?: boolean | null;
    banExpires?: Date | string | null;
  };

  if (user.banned) {
    const expires = user.banExpires ? new Date(user.banExpires) : null;
    if (!expires || expires.getTime() > Date.now()) {
      return null;
    }
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!user || !isAdminRole(user.role)) return null;
  return user;
}
