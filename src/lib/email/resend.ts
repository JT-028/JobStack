import { waitUntil } from "@vercel/functions";
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom =
  process.env.EMAIL_FROM?.trim() || "JobStack <onboarding@resend.dev>";

export function getAppOrigin() {
  return (
    process.env.BETTER_AUTH_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function getEmailLogoUrl() {
  return `${getAppOrigin()}/icons/icon-192.png`;
}

function getResendClient() {
  if (!resendApiKey) {
    throw new Error(
      "[email] RESEND_API_KEY is missing. Add it to .env.local to send auth emails.",
    );
  }
  return new Resend(resendApiKey);
}

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

/**
 * Queue an email without blocking the auth response (timing-safe).
 * On Vercel, waitUntil keeps the send alive after the response returns.
 */
export function queueEmail(input: SendEmailInput) {
  const sendPromise = (async () => {
    try {
      const resend = getResendClient();
      const result = await resend.emails.send({
        from: emailFrom,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      });
      if (result.error) {
        console.error("[email] Resend error:", result.error);
      }
    } catch (error) {
      console.error("[email] Failed to send:", error);
    }
  })();

  try {
    waitUntil(sendPromise);
  } catch {
    // Outside Vercel (e.g. local Node), waitUntil may be a no-op or throw —
    // still fire the promise so local sends complete.
    void sendPromise;
  }
}
