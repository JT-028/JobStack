import type { Area } from "react-easy-crop";

/**
 * Load an image from a blob/object URL for canvas cropping.
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", (e) => reject(e));
    img.crossOrigin = "anonymous";
    img.src = src;
  });
}

/**
 * Crop a source image to the given pixel area (from react-easy-crop)
 * and export as a JPEG blob suitable for avatar upload.
 */
export async function getCroppedImageBlob(
  imageSrc: string,
  pixelCrop: Area,
  opts?: {
    mimeType?: string;
    quality?: number;
    /** Output square size in px (default 512). */
    outputSize?: number;
  },
): Promise<Blob> {
  const image = await loadImage(imageSrc);
  const mimeType = opts?.mimeType ?? "image/jpeg";
  const quality = opts?.quality ?? 0.92;
  const outputSize = opts?.outputSize ?? 512;

  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  // Export square pixels; UI displays them as circles (CSS rounded-full).
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outputSize,
    outputSize,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to export cropped image"));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality,
    );
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to read image"));
    };
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(blob);
  });
}
