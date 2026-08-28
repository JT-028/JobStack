import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { getAdminEmails } from "./roles";
import * as schema from "./schema";

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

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

export const auth = betterAuth({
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
    sendResetPassword: async ({ user, url }) => {
      console.info(`[auth] Password reset for ${user.email}: ${url}`);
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
