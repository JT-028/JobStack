type EmailTemplateInput = {
  name?: string | null;
  url: string;
  logoUrl: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function layout({
  preview,
  title,
  bodyHtml,
  ctaLabel,
  url,
  logoUrl,
}: {
  preview: string;
  title: string;
  bodyHtml: string;
  ctaLabel: string;
  url: string;
  logoUrl: string;
}) {
  const safeUrl = escapeHtml(url);
  const safeLogo = escapeHtml(logoUrl);
  const safeTitle = escapeHtml(title);
  const safeCta = escapeHtml(ctaLabel);
  const safePreview = escapeHtml(preview);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safePreview}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border-radius:16px;border:1px solid #e4e4e7;overflow:hidden;">
          <tr>
            <td style="padding:28px 28px 8px 28px;text-align:center;">
              <img src="${safeLogo}" alt="JobStack" width="56" height="56" style="display:inline-block;border-radius:14px;" />
              <div style="margin-top:12px;font-size:18px;font-weight:650;letter-spacing:-0.02em;color:#18181b;">JobStack</div>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 28px 8px 28px;">
              <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.25;font-weight:600;letter-spacing:-0.03em;color:#18181b;">${safeTitle}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 28px 28px;" align="center">
              <a href="${safeUrl}" style="display:inline-block;background-color:#18181b;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px;border-radius:10px;">${safeCta}</a>
              <p style="margin:18px 0 0 0;font-size:12px;line-height:1.5;color:#71717a;word-break:break-all;">
                Or paste this link into your browser:<br />
                <a href="${safeUrl}" style="color:#52525b;">${safeUrl}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px 24px 28px;border-top:1px solid #f4f4f5;text-align:center;">
              <p style="margin:0;font-size:12px;line-height:1.5;color:#a1a1aa;">
                Job search, organized — board, table, and stats in one place.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function verifyEmailTemplate({ name, url, logoUrl }: EmailTemplateInput) {
  const displayName = name?.trim() || "there";
  const safeName = escapeHtml(displayName);

  const html = layout({
    preview: "Confirm your email to finish setting up JobStack.",
    title: "Verify your email",
    bodyHtml: `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.55;color:#3f3f46;">Hi ${safeName},</p>
      <p style="margin:0;font-size:15px;line-height:1.55;color:#3f3f46;">Thanks for signing up for JobStack. Confirm this email address so we know it belongs to you, then you can start tracking applications.</p>
      <p style="margin:16px 0 0 0;font-size:13px;line-height:1.5;color:#71717a;">This link expires soon. If you didn’t create a JobStack account, you can ignore this email.</p>`,
    ctaLabel: "Verify email",
    url,
    logoUrl,
  });

  const text = [
    `Hi ${displayName},`,
    "",
    "Thanks for signing up for JobStack. Verify your email with this link:",
    url,
    "",
    "If you didn’t create a JobStack account, you can ignore this email.",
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

  const html = layout({
    preview: "Reset your JobStack password.",
    title: "Reset your password",
    bodyHtml: `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.55;color:#3f3f46;">Hi ${safeName},</p>
      <p style="margin:0;font-size:15px;line-height:1.55;color:#3f3f46;">We received a request to reset the password for your JobStack account. Use the button below to choose a new one.</p>
      <p style="margin:16px 0 0 0;font-size:13px;line-height:1.5;color:#71717a;">If you didn’t ask for a reset, you can safely ignore this email — your password won’t change.</p>`,
    ctaLabel: "Reset password",
    url,
    logoUrl,
  });

  const text = [
    `Hi ${displayName},`,
    "",
    "We received a request to reset your JobStack password. Use this link:",
    url,
    "",
    "If you didn’t ask for a reset, you can ignore this email.",
  ].join("\n");

  return {
    subject: "Reset your JobStack password",
    html,
    text,
  };
}
