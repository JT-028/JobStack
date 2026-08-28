type EmailTemplateInput = {
  name?: string | null;
  url: string;
  logoUrl: string;
};

/** JobStack brand tokens aligned with the auth experience. */
export const emailBrand = {
  ink: "#0f172a",
  inkSoft: "#1e293b",
  orange: "#FC7819",
  paper: "#f8fafc",
  card: "#ffffff",
  border: "#e2e8f0",
  muted: "#64748b",
  body: "#334155",
  faint: "#94a3b8",
} as const;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type LayoutInput = {
  preview: string;
  eyebrow: string;
  title: string;
  greetingHtml: string;
  bodyHtml: string;
  ctaLabel: string;
  url: string;
  logoUrl: string;
  footnote: string;
};

/**
 * Single HTML layout for app-sent mail and Resend dashboard exports.
 * Keep email-client-safe inline styles only (no CSS gradients).
 */
export function renderEmailLayout({
  preview,
  eyebrow,
  title,
  greetingHtml,
  bodyHtml,
  ctaLabel,
  url,
  logoUrl,
  footnote,
}: LayoutInput) {
  const b = emailBrand;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:${b.paper};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${b.ink};-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${preview}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:${b.paper};padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:${b.card};border-radius:18px;border:1px solid ${b.border};overflow:hidden;box-shadow:0 12px 40px rgba(15,23,42,0.06);">
          <!-- Brand header -->
          <tr>
            <td style="background-color:${b.ink};padding:0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding:28px 28px 24px 28px;" align="center">
                    <img src="${logoUrl}" alt="JobStack" width="56" height="56" style="display:block;margin:0 auto 14px auto;border:0;border-radius:14px;outline:none;" />
                    <div style="font-size:20px;line-height:1.2;font-weight:700;letter-spacing:-0.03em;color:#ffffff;">JobStack</div>
                    <div style="margin-top:8px;font-size:13px;line-height:1.4;font-weight:500;color:rgba(255,255,255,0.72);">Job search, organized</div>
                  </td>
                </tr>
                <tr>
                  <td style="height:4px;line-height:4px;font-size:0;background-color:${b.orange};">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 32px 8px 32px;">
              <p style="margin:0 0 10px 0;font-size:12px;line-height:1.4;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${b.orange};">${eyebrow}</p>
              <h1 style="margin:0 0 16px 0;font-size:26px;line-height:1.2;font-weight:650;letter-spacing:-0.035em;color:${b.ink};">${title}</h1>
              ${greetingHtml}
              ${bodyHtml}
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding:20px 32px 8px 32px;" align="center">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" bgcolor="${b.orange}" style="border-radius:12px;background-color:${b.orange};">
                    <a href="${url}" style="display:inline-block;padding:14px 28px;font-size:15px;line-height:1;font-weight:700;letter-spacing:-0.01em;color:#ffffff;text-decoration:none;border-radius:12px;background-color:${b.orange};">
                      ${ctaLabel}
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:20px 0 0 0;font-size:12px;line-height:1.55;color:${b.muted};word-break:break-all;">
                Button not working? Paste this link into your browser:<br />
                <a href="${url}" style="color:${b.inkSoft};text-decoration:underline;">${url}</a>
              </p>
            </td>
          </tr>

          <!-- Footnote -->
          <tr>
            <td style="padding:20px 32px 28px 32px;">
              <p style="margin:0;font-size:13px;line-height:1.55;color:${b.muted};">${footnote}</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 28px 24px 28px;border-top:1px solid ${b.border};background-color:#fbfdff;" align="center">
              <p style="margin:0 0 6px 0;font-size:13px;line-height:1.4;font-weight:650;letter-spacing:-0.02em;color:${b.ink};">JobStack</p>
              <p style="margin:0;font-size:12px;line-height:1.5;color:${b.faint};">
                Board, table, and stats for every application you track.
              </p>
            </td>
          </tr>
        </table>

        <p style="margin:20px 0 0 0;font-size:11px;line-height:1.5;color:${b.faint};text-align:center;">
          You’re receiving this because of an account action on JobStack.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function verifyEmailTemplate({ name, url, logoUrl }: EmailTemplateInput) {
  const displayName = name?.trim() || "there";
  const safeName = escapeHtml(displayName);
  const b = emailBrand;

  const html = renderEmailLayout({
    preview: escapeHtml("Confirm your email to finish setting up JobStack."),
    eyebrow: escapeHtml("Welcome to JobStack"),
    title: escapeHtml("Verify your email"),
    greetingHtml: `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:${b.body};">Hi ${safeName},</p>`,
    bodyHtml: `<p style="margin:0;font-size:15px;line-height:1.6;color:${b.body};">Thanks for signing up. Confirm this address so we know it belongs to you — then you can start stacking applications on your board.</p>`,
    ctaLabel: escapeHtml("Verify email"),
    url: escapeHtml(url),
    logoUrl: escapeHtml(logoUrl),
    footnote: escapeHtml(
      "This link expires soon. If you didn’t create a JobStack account, you can ignore this email.",
    ),
  });

  const text = [
    `Hi ${displayName},`,
    "",
    "Thanks for signing up for JobStack. Verify your email with this link:",
    url,
    "",
    "If you didn’t create a JobStack account, you can ignore this email.",
    "",
    "— JobStack",
    "Job search, organized",
  ].join("\n");

  return {
    subject: "Verify your JobStack email",
    html,
    text,
  };
}

export function resetPasswordTemplate({ name, url, logoUrl }: EmailTemplateInput) {
  const displayName = name?.trim() || "there";
  const safeName = escapeHtml(displayName);
  const b = emailBrand;

  const html = renderEmailLayout({
    preview: escapeHtml("Reset your JobStack password."),
    eyebrow: escapeHtml("Account security"),
    title: escapeHtml("Reset your password"),
    greetingHtml: `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:${b.body};">Hi ${safeName},</p>`,
    bodyHtml: `<p style="margin:0;font-size:15px;line-height:1.6;color:${b.body};">We received a request to reset the password for your JobStack account. Use the button below to choose a new one.</p>`,
    ctaLabel: escapeHtml("Reset password"),
    url: escapeHtml(url),
    logoUrl: escapeHtml(logoUrl),
    footnote: escapeHtml(
      "If you didn’t ask for a reset, you can safely ignore this email — your password won’t change.",
    ),
  });

  const text = [
    `Hi ${displayName},`,
    "",
    "We received a request to reset your JobStack password. Use this link:",
    url,
    "",
    "If you didn’t ask for a reset, you can ignore this email.",
    "",
    "— JobStack",
    "Job search, organized",
  ].join("\n");

  return {
    subject: "Reset your JobStack password",
    html,
    text,
  };
}

/** Resend dashboard HTML — same layout, triple-mustache variables. */
export function resendVerifyEmailHtml() {
  const b = emailBrand;
  return renderEmailLayout({
    preview: "Confirm your email to finish setting up JobStack.",
    eyebrow: "Welcome to JobStack",
    title: "Verify your email",
    greetingHtml: `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:${b.body};">Hi {{{NAME}}},</p>`,
    bodyHtml: `<p style="margin:0;font-size:15px;line-height:1.6;color:${b.body};">Thanks for signing up. Confirm this address so we know it belongs to you — then you can start stacking applications on your board.</p>`,
    ctaLabel: "Verify email",
    url: "{{{ACTION_URL}}}",
    logoUrl: "{{{LOGO_URL}}}",
    footnote:
      "This link expires soon. If you didn’t create a JobStack account, you can ignore this email.",
  });
}

export function resendResetPasswordHtml() {
  const b = emailBrand;
  return renderEmailLayout({
    preview: "Reset your JobStack password.",
    eyebrow: "Account security",
    title: "Reset your password",
    greetingHtml: `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:${b.body};">Hi {{{NAME}}},</p>`,
    bodyHtml: `<p style="margin:0;font-size:15px;line-height:1.6;color:${b.body};">We received a request to reset the password for your JobStack account. Use the button below to choose a new one.</p>`,
    ctaLabel: "Reset password",
    url: "{{{ACTION_URL}}}",
    logoUrl: "{{{LOGO_URL}}}",
    footnote:
      "If you didn’t ask for a reset, you can safely ignore this email — your password won’t change.",
  });
}
