import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { sendPasswordResetEmail, sendVerificationEmail } from "./email/send";
import { getAdminEmails } from "./roles";
import * as schema from "./schema";

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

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

let adminEmailsPromoted = false;

export async function promoteAdminEmails() {
  if (adminEmailsPromoted) return;
  adminEmailsPromoted = true;

  const emails = getAdminEmails();
  if (emails.length === 0) return;

  await db.execute(
    sql`update "user" set role = 'admin', updated_at = now() where lower(email) in (${sql.join(
      emails.map((email) => sql`${email}`),
      sql`, `,
    )})`,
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
    },
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    // Session is created after the user clicks the verification link
    // (emailVerification.autoSignInAfterVerification).
    autoSignIn: false,
    sendResetPassword: async ({ user, url }) => {
      sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        url,
      });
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
    }),
    nextCookies(),
  ],
});

export async function setUserRoleByEmail(email: string, role: "user" | "admin") {
  await db.execute(
    sql`update "user" set role = ${role}, updated_at = now() where lower(email) = ${email.toLowerCase()}`,
  );
}
