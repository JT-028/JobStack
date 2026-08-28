import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });

const emails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

if (!process.env.DATABASE_URL_UNPOOLED) {
  console.error("DATABASE_URL_UNPOOLED is missing");
  process.exit(1);
}

if (emails.length === 0) {
  console.error("Set ADMIN_EMAILS in .env.local (comma-separated)");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL_UNPOOLED);

const promoted = await sql`
  update "user"
  set role = 'admin', updated_at = now()
  where lower(email) = any(${emails})
  returning id, email, role
`;

const demoted = await sql`
  update "user"
  set role = 'user', updated_at = now()
  where role = 'admin'
    and lower(email) <> all(${emails})
  returning id, email, role
`;

console.log(`Promoted ${promoted.length} user(s) to admin:`);
for (const row of promoted) {
  console.log(`- ${row.email} (${row.id})`);
}

console.log(`Demoted ${demoted.length} user(s) to user:`);
for (const row of demoted) {
  console.log(`- ${row.email} (${row.id})`);
}
