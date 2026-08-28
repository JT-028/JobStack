/** Max length for data-URL stored in user.image (~300KB binary after base64). */
export const MAX_AVATAR_DATA_URL_CHARS = 400_000;

const ALLOWED_DATA_IMAGE =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i;

/**
 * Server-side avatar validation for Better Auth update-user.
 * Empty string clears the image. Only http(s) URLs or small data:image URLs.
 */
export function validateAvatarImage(image: unknown): string | null {
  if (image == null) return null;
  if (typeof image !== "string") return "Avatar must be a string";

  const trimmed = image.trim();
  if (trimmed === "") return null; // clear avatar

  if (trimmed.length > MAX_AVATAR_DATA_URL_CHARS) {
    return `Avatar is too large (max ${MAX_AVATAR_DATA_URL_CHARS} characters)`;
  }

  if (trimmed.startsWith("data:")) {
    if (!ALLOWED_DATA_IMAGE.test(trimmed)) {
      return "Avatar data URL must be image/jpeg, image/png, or image/webp";
    }
    return null;
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "Avatar URL must use http or https";
    }
    return null;
  } catch {
    return "Avatar must be a valid image data URL or http(s) URL";
  }
}
