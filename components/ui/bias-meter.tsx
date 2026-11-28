import { cn } from "@/lib/utils";

type BiasMeterProps = {
  left: number;
  center: number;
  right: number;
  size?: "sm" | "md";
  showScale?: boolean;
  className?: string;
};

type Segment = {
  key: "left" | "center" | "right";
  label: string;
  value: number;
  className: string;
};

/** Below this rendered width (%), a segment's label is hidden visually. */
const MIN_LABEL_WIDTH = 12;
/** Below this rendered width (%), a segment uses its short label ("L 20%"). */
const FULL_LABEL_WIDTH = 25;

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function formatPercentage(value: number): string {
  return `${Math.round(value)}%`;
}

export function BiasMeter({
  left,
  center,
  right,
  size = "md",
  showScale = false,
  className,
}: BiasMeterProps) {
  const values = {
    left: clampPercentage(left),
    center: clampPercentage(center),
    right: clampPercentage(right),
  };
  const total = values.left + values.center + values.right;

  const segments: Segment[] = [
    { key: "left", label: "Left", value: values.left, className: "bg-bias-left text-white" },
    { key: "center", label: "Center", value: values.center, className: "bg-bias-center text-ink" },
    { key: "right", label: "Right", value: values.right, className: "bg-bias-right text-white" },
  ];

  const ariaLabel = `AI-estimated framing: ${segments
    .map((segment) => `${segment.label} ${formatPercentage(segment.value)}`)
    .join(", ")}`;

  return (
    <div className={cn("w-full", className)}>
      <div
        role="img"
        aria-label={ariaLabel}
        className={cn(
          "flex w-full overflow-hidden rounded-sm bg-bias-center",
          size === "md" ? "h-6" : "h-5",
        )}
      >
        {segments.map((segment) => {
          // Widths are normalized so the bar always fills; labels keep the given values.
          const width = total > 0 ? (segment.value / total) * 100 : 0;
          if (width <= 0) return null;

          return (
            <div
              key={segment.key}
              aria-hidden
              className={cn(
                "flex min-w-0 items-center justify-center px-1 font-medium",
                size === "md" ? "text-body-sm" : "text-caption",
                segment.className,
              )}
              style={{ width: `${width}%` }}
            >
              {width >= MIN_LABEL_WIDTH ? (
                <span className="truncate leading-none">
                  {width >= FULL_LABEL_WIDTH ? segment.label : segment.label.charAt(0)}{" "}
                  {formatPercentage(segment.value)}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      {showScale ? (
        <div aria-hidden className="mt-2 flex justify-between text-caption text-ink-muted">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      ) : null}
    </div>
  );
}
