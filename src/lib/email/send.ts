import { getEmailLogoUrl, queueEmail } from "./resend";
import { resetPasswordTemplate, verifyEmailTemplate } from "./templates";

export function sendVerificationEmail({
  email,
  name,
  url,
}: {
  email: string;
  name?: string | null;
  url: string;
}) {
  const template = verifyEmailTemplate({
    name,
    url,
    logoUrl: getEmailLogoUrl(),
  });
  queueEmail({
    to: email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

export function sendPasswordResetEmail({
  email,
  name,
  url,
}: {
  email: string;
  name?: string | null;
  url: string;
}) {
  const template = resetPasswordTemplate({
    name,
    url,
    logoUrl: getEmailLogoUrl(),
  });
  queueEmail({
    to: email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}
