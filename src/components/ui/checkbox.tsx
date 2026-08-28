"use client";

import { cn } from "@/lib/utils";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import * as React from "react";

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "flex size-11 items-center justify-center rounded-full text-ink",
        className,
      )}
      {...props}
    >
      <span className="flex size-5 items-center justify-center rounded border border-hairline bg-canvas data-[state=checked]:bg-primary">
        <CheckboxPrimitive.Indicator>
          <Check className="size-3.5 text-white" />
        </CheckboxPrimitive.Indicator>
      </span>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
