import { cn } from "@/lib/utils";
import * as React from "react";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full rounded-2xl border border-hairline bg-canvas px-4 text-sm text-ink placeholder:text-ash",
        "focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20",
        "aria-invalid:border-primary aria-invalid:text-primary",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
