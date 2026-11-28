import type { BiasLabel } from "@/lib/articles/types";

/** Text color for a framing label (bias colors only for left/right). */
export function framingTextClass(label: BiasLabel | "left" | "center" | "right"): string {
  if (label === "left") return "text-bias-left";
  if (label === "right") return "text-bias-right";
  return "text-ink";
}
