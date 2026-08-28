import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

function getAuthBaseURL() {
  // In the browser, always use the current origin so production never calls
  // a baked-in localhost URL from a bad NEXT_PUBLIC_APP_URL at build time.
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.BETTER_AUTH_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export const authClient = createAuthClient({
  baseURL: getAuthBaseURL(),
  plugins: [adminClient()],
});
