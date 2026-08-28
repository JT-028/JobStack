const DEFAULT_PATH = "/dashboard/board";

/** True only for http(s) URLs — blocks javascript:/data: in anchors. */
export function isSafeHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Allow only same-origin relative paths for post-auth redirects.
 * Rejects protocol-relative URLs (`//evil`), backslashes, and absolutes.
 */
export function safeRedirectPath(
  value: string | null | undefined,
  fallback: string = DEFAULT_PATH,
): string {
  if (!value) return fallback;

  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }

  // Block nested open-redirect tricks like "/\\evil.com" after normalization.
  try {
    const url = new URL(trimmed, "http://localhost");
    if (url.hostname !== "localhost") return fallback;
    if (url.username || url.password) return fallback;
    const path = `${url.pathname}${url.search}${url.hash}`;
    if (!path.startsWith("/") || path.startsWith("//")) return fallback;
    return path;
  } catch {
    return fallback;
  }
}
