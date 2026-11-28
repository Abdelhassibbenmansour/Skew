import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium",
    "transition-colors duration-150 outline-none",
    "focus-visible:ring-2 focus-visible:ring-bias-right/40 focus-visible:ring-offset-2",
    "disabled:cursor-not-allowed",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-ink text-white hover:bg-ink-hover disabled:bg-disabled disabled:text-disabled-foreground",
        secondary:
          "border border-border bg-white text-ink hover:bg-surface disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
        outline:
          "border border-border bg-white text-ink hover:border-ink/30 disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
        text: "bg-transparent text-ink hover:text-bias-right disabled:text-disabled-foreground",
      },
      size: {
        sm: "h-8 px-3 text-body-sm",
        md: "h-10 px-4 text-body",
      },
    },
    compoundVariants: [{ variant: "text", class: "px-0" }],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
