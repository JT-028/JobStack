import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { defaultAc } from "better-auth/plugins/admin/access";
import { sql } from "drizzle-orm";
import { validateAvatarImage } from "./avatar";
import { db } from "./db";
import { sendPasswordResetEmail, sendVerificationEmail } from "./email/send";
import { getAdminEmails } from "./roles";
import * as schema from "./schema";

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

/** Admin role without impersonation permissions. */
const adminRoleNoImpersonate = defaultAc.newRole({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "delete",
    "set-password",
    "set-email",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
});

const userRole = defaultAc.newRole({
  user: [],
  session: [],
});

function assertAuthUrlConfig() {
  const betterAuthUrl = (process.env.BETTER_AUTH_URL ?? "").replace(/\/$/, "");
  const publicAppUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");

  if (!betterAuthUrl) {
    console.error(
      "[auth] BETTER_AUTH_URL is missing. For local Better Auth set it to http://localhost:3000 (same origin as the Next.js app).",
    );
    return;
  }

  if (/neonauth\.|\/auth$/i.test(betterAuthUrl) && !betterAuthUrl.includes("localhost")) {
    console.error(
      "[auth] BETTER_AUTH_URL looks like a Neon Auth / hosted auth URL. This app uses Better Auth inside Next.js, so BETTER_AUTH_URL must be your app origin (e.g. http://localhost:3000), not a neonauth host.",
    );
  }

  if (publicAppUrl && betterAuthUrl !== publicAppUrl) {
    console.error(
      `[auth] BETTER_AUTH_URL (${betterAuthUrl}) must match NEXT_PUBLIC_APP_URL (${publicAppUrl}). Mismatched values break /api/auth/* (often as 404).`,
    );
  }
}

assertAuthUrlConfig();

let adminEmailsSynced = false;

/**
 * Keep DB admin roles aligned with ADMIN_EMAILS:
 * - emails in the list → role = admin
 * - existing admins not in the list → role = user
 *
 * Skips entirely when ADMIN_EMAILS is empty so a missing env var cannot
 * wipe every admin. Runs once per process.
 */
export async function promoteAdminEmails() {
  const emails = getAdminEmails();
  // Do not latch when the list is empty — env may load later.
  if (emails.length === 0) return;
  if (adminEmailsSynced) return;
  adminEmailsSynced = true;

  const emailList = sql.join(
    emails.map((email) => sql`${email}`),
    sql`, `,
  );

  await db.execute(
    sql`update "user" set role = 'admin', updated_at = now() where lower(email) in (${emailList})`,
  );

  await db.execute(
    sql`update "user" set role = 'user', updated_at = now() where role = 'admin' and lower(email) not in (${emailList})`,
  );
}

const appOrigin = (process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "")
  .replace(/\/$/, "");
const vercelOrigin = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL.replace(/^https?:\/\//, "")}`
  : "";

export const auth = betterAuth({
  baseURL: appOrigin || undefined,
  trustedOrigins: [appOrigin, vercelOrigin, process.env.NEXT_PUBLIC_APP_URL]
    .filter(Boolean)
    .map((origin) => origin!.replace(/\/$/, "")),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...schema,
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
      rateLimit: schema.rateLimit,
    },
  }),
  advanced: {
    ipAddress: {
      // Prefer platform single-value headers so multi-hop XFF does not
      // collapse rate limits into one shared "no-trusted-ip" bucket.
      ipAddressHeaders: [
        "cf-connecting-ip",
        "x-vercel-forwarded-for",
        "x-real-ip",
        "x-forwarded-for",
      ],
    },
  },
  // Belt-and-suspenders: block impersonation endpoints even if permissions change.
  disabledPaths: ["/admin/impersonate-user", "/admin/stop-impersonating"],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/update-user") return;
      const body = ctx.body as { image?: unknown } | undefined;
      if (!body || !("image" in body)) return;
      const message = validateAvatarImage(body.image);
      if (message) {
        throw new APIError("BAD_REQUEST", { message });
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/admin/set-user-password") return;
      const body = ctx.body as { userId?: unknown } | undefined;
      const userId = typeof body?.userId === "string" ? body.userId : null;
      if (!userId) return;
      await ctx.context.internalAdapter.deleteUserSessions(userId);
    }),
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    // Session is created after the user clicks the verification link
    // (emailVerification.autoSignInAfterVerification).
    autoSignIn: false,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        url,
      });
    },
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    // Keep Better Auth defaults for /sign-in and /sign-up (3 / 10s).
    customRules: {
      "/request-password-reset": { window: 60, max: 3 },
      "/forget-password": { window: 60, max: 3 },
      "/send-verification-email": { window: 60, max: 3 },
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      sendVerificationEmail({
        email: user.email,
        name: user.name,
        url,
      });
    },
  },
  socialProviders:
    googleId && googleSecret
      ? {
          google: {
            clientId: googleId,
            clientSecret: googleSecret,
          },
        }
      : undefined,
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const emails = getAdminEmails();
          if (emails.includes(user.email.toLowerCase())) {
            return {
              data: {
                ...user,
                role: "admin",
              },
            };
          }
          return { data: user };
        },
      },
    },
  },
  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
      roles: {
        admin: adminRoleNoImpersonate,
        user: userRole,
      },
    }),
    nextCookies(),
  ],
});

export async function setUserRoleByEmail(email: string, role: "user" | "admin") {
  await db.execute(
    sql`update "user" set role = ${role}, updated_at = now() where lower(email) = ${email.toLowerCase()}`,
  );
}
