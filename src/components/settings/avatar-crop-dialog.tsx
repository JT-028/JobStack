"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import Cropper, { type Area, type Point } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { Loader2, Minus, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getCroppedImageBlob } from "@/lib/utils/crop-image";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  imageSrc: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (file: File) => void | Promise<void>;
  pending?: boolean;
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;

/**
 * Social-style avatar editor: circular crop, drag to pan, pinch/slider zoom,
 * live circular preview.
 *
 * Uses a plain fixed overlay (not Dialog) so the file-picker close click
 * cannot immediately dismiss it.
 */
export function AvatarCropDialog({
  open,
  imageSrc,
  onOpenChange,
  onConfirm,
  pending = false,
}: Props) {
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !imageSrc) return;
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setPreviewUrl(null);
    setError(null);
  }, [open, imageSrc]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending && !exporting) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange, pending, exporting]);

  useEffect(() => {
    if (!open || !imageSrc || !croppedAreaPixels) return;
    let cancelled = false;
    let objectUrl: string | null = null;

    void (async () => {
      try {
        const blob = await getCroppedImageBlob(imageSrc, croppedAreaPixels, {
          outputSize: 256,
          mimeType: "image/jpeg",
          quality: 0.88,
        });
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return objectUrl;
        });
      } catch {
        // ignore preview failures while dragging
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, imageSrc, croppedAreaPixels]);

  useEffect(() => {
    if (open) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [open]);

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleConfirm = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setError(null);
    setExporting(true);
    try {
      const blob = await getCroppedImageBlob(imageSrc, croppedAreaPixels, {
        outputSize: 512,
        mimeType: "image/jpeg",
        quality: 0.92,
      });
      const file = new File([blob], `avatar-${Date.now()}.jpg`, {
        type: "image/jpeg",
      });
      await onConfirm(file);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not crop image");
    } finally {
      setExporting(false);
    }
  };

  const busy = pending || exporting;
  const show = mounted && open && Boolean(imageSrc);

  if (!show || !imageSrc) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close crop editor"
        className="absolute inset-0 bg-black/70 supports-backdrop-filter:backdrop-blur-sm"
        disabled={busy}
        onClick={() => {
          if (!busy) onOpenChange(false);
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[101] flex max-h-[min(92dvh,720px)] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-border bg-background shadow-2xl sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b px-5 py-4">
          <div className="min-w-0 space-y-1">
            <h2 id={titleId} className="text-sm font-semibold text-foreground">
              Adjust profile photo
            </h2>
            <p className="text-xs text-muted-foreground">
              Drag to reposition. Pinch or use the slider to zoom.
            </p>
          </div>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            disabled={busy}
            aria-label="Close"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="relative mx-auto h-[min(70vw,320px)] w-full max-w-[320px] overflow-hidden rounded-xl bg-neutral-900">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              zoomWithScroll
              objectFit="horizontal-cover"
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              style={{
                containerStyle: {
                  width: "100%",
                  height: "100%",
                  borderRadius: "0.75rem",
                },
                cropAreaStyle: {
                  border: "2px solid rgba(255,255,255,0.95)",
                  boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)",
                },
              }}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="avatar-zoom" className="text-xs">
                Zoom
              </Label>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {Math.round(zoom * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                className="shrink-0"
                disabled={busy || zoom <= MIN_ZOOM}
                onClick={() =>
                  setZoom((z) => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)))
                }
                aria-label="Zoom out"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <input
                id="avatar-zoom"
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={ZOOM_STEP}
                value={zoom}
                disabled={busy}
                onChange={(e) => setZoom(Number(e.target.value))}
                className={cn(
                  "h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                )}
              />
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                className="shrink-0"
                disabled={busy || zoom >= MAX_ZOOM}
                onClick={() =>
                  setZoom((z) => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)))
                }
                aria-label="Zoom in"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              On touch devices, pinch the photo to zoom.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 p-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-background bg-muted shadow-sm ring-1 ring-border">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Crop preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                  …
                </div>
              )}
            </div>
            <div className="min-w-0 text-sm">
              <p className="font-medium text-foreground">How it will look</p>
              <p className="text-xs text-muted-foreground">
                Preview updates as you drag and zoom. This is how your photo
                appears in the app.
              </p>
            </div>
          </div>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {error}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t bg-muted/30 px-5 py-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={busy || !croppedAreaPixels}
            onClick={() => void handleConfirm()}
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              "Save photo"
            )}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
