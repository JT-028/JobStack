import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "rounded-full bg-primary px-5 text-white hover:bg-[#c4001d]",
        ghost: "rounded-full bg-transparent px-5 text-body hover:bg-surface-card",
        outline:
          "rounded-full border border-hairline bg-canvas px-5 text-body hover:bg-surface-card",
        secondary:
          "rounded-full bg-surface-card px-5 text-ink hover:bg-hairline",
      },
      size: {
        default: "min-h-11 h-11 text-sm",
        sm: "min-h-11 h-11 px-3 text-xs",
        icon: "size-11 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
