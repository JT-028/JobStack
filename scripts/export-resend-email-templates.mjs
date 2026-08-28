/**
 * Regenerates emails/resend/*.html from src/lib/email/templates.ts
 * so Resend dashboard HTML never drifts from app-sent mail.
 *
 * Usage: node scripts/export-resend-email-templates.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const templatesUrl = pathToFileURL(
  path.join(root, "src/lib/email/templates.ts"),
).href;

const {
  resendVerifyEmailHtml,
  resendResetPasswordHtml,
} = await import(templatesUrl);

const outDir = path.join(root, "emails", "resend");
mkdirSync(outDir, { recursive: true });

const files = [
  ["verify-email.html", resendVerifyEmailHtml()],
  ["reset-password.html", resendResetPasswordHtml()],
];

for (const [name, html] of files) {
  const filePath = path.join(outDir, name);
  writeFileSync(filePath, `${html.trim()}\n`, "utf8");
  console.log(`Wrote ${path.relative(root, filePath)}`);
}
