import { cn } from "@/lib/utils";
import * as React from "react";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-28 w-full rounded-2xl border border-hairline bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ash",
        "focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20",
        "aria-invalid:border-primary",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
