import { cn } from "@/lib/utils";

type JobStackLogoProps = {
  className?: string;
  /**
   * Force a light (white) mark for dark solid backgrounds.
   * Prefer omitting this and letting dark: invert handle light/dark surfaces.
   */
  light?: boolean;
  size?: number;
  alt?: string;
};

export function JobStackLogo({
  className,
  light = false,
  size = 32,
  alt = "JobStack",
}: JobStackLogoProps) {
  return (
    // Transparent PNG mark — CSS filter adapts to light/dark without a circle tile
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/icons/jobstack-mark.png"
      alt={alt}
      width={size}
      height={size}
      className={cn(
        "object-contain",
        light ? "brightness-0 invert" : "brightness-0 dark:invert",
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}
