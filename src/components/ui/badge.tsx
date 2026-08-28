import { cn } from "@/lib/utils";
import * as React from "react";

function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center rounded-full px-3 py-2 button-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
