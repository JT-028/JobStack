import { authClient } from "@/lib/auth-client";

/**
 * Sign out and hard-navigate to login.
 * Soft Next.js transitions after clearing the session often fail (stale RSC /
 * service-worker document cache), so a full page load is required.
 */
export async function signOutToLogin() {
  try {
    await authClient.signOut();
  } catch {
    // Still leave the app even if the network call fails.
  }

  if (typeof window !== "undefined") {
    window.location.assign("/login");
  }
}
