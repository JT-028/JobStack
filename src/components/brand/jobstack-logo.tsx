import { cn } from "@/lib/utils";

type JobStackLogoProps = {
  className?: string;
  /** When true, invert/force light mark for dark backgrounds */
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
    // SVG logo — use img so we don't need Next Image SVG config
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/icons/jobstack-icon.svg"
      alt={alt}
      width={size}
      height={size}
      className={cn(
        "size-full object-contain",
        light && "brightness-0 invert",
        className,
      )}
    />
  );
}
