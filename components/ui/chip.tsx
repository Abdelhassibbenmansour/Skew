import type { ReactNode } from "react";
import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

const baseClasses =
  "inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-background-secondary font-medium text-ink";

const sizeClasses = {
  sm: "h-7 gap-1.5 px-2.5 text-caption",
  md: "h-8 gap-2 px-3 text-body-sm",
} as const;

const iconSizeClasses = {
  sm: "size-3.5",
  md: "size-4",
} as const;

type ChipProps = {
  children: ReactNode;
  size?: keyof typeof sizeClasses;
  showPlus?: boolean;
  onClick?: () => void;
  className?: string;
};

export function Chip({ children, size = "md", showPlus = false, onClick, className }: ChipProps) {
  const classes = cn(baseClasses, sizeClasses[size], className);
  const content = (
    <>
      {children}
      {showPlus ? (
        <Plus aria-hidden className={iconSizeClasses[size]} strokeWidth={2} />
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          classes,
          "transition-colors duration-150 hover:bg-bias-center focus-visible:ring-2 focus-visible:ring-bias-right/40 focus-visible:outline-none",
        )}
      >
        {content}
      </button>
    );
  }

  return <span className={classes}>{content}</span>;
}
