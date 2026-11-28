import { cn } from "@/lib/utils";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
  className?: string;
};

const sizeClasses: Record<NonNullable<LogoProps["size"]>, { word: string; sub: string }> = {
  sm: { word: "text-2xl", sub: "text-[10px] -mt-1" },
  md: { word: "text-4xl", sub: "text-sm -mt-1.5" },
  lg: { word: "text-6xl", sub: "text-xl -mt-2.5" },
};

export function Logo({ size = "md", tone = "dark", className }: LogoProps) {
  const sizes = sizeClasses[size];

  return (
    <span
      role="img"
      aria-label="biasly News"
      className={cn("inline-flex flex-col items-end leading-none select-none", className)}
    >
      <span
        aria-hidden
        className={cn(
          "font-bold tracking-[-0.04em]",
          sizes.word,
          tone === "dark" ? "text-ink" : "text-white",
        )}
      >
        biasly
      </span>
      <span
        aria-hidden
        className={cn(
          "font-semibold tracking-[-0.01em]",
          sizes.sub,
          tone === "dark" ? "text-ink-muted" : "text-white/80",
        )}
      >
        News
      </span>
    </span>
  );
}
