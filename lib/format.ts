const publishedDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** Deterministic absolute date (e.g. "Jun 1, 2026") — safe for static prerendering. */
export function formatPublishedDate(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? "" : publishedDateFormatter.format(date);
}

/** 0–1 → "72%". */
export function formatConfidence(confidence: number): string {
  return `${Math.round(Math.min(1, Math.max(0, confidence)) * 100)}%`;
}

const WORDS_PER_MINUTE = 220;

/** Deterministic read time from word count (minimum 1 minute). */
export function estimateReadMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** −0.12 → "−0.12", 0.4 → "+0.40". */
export function formatSentimentScore(score: number): string {
  const fixed = Math.abs(score).toFixed(2);
  if (score > 0) return `+${fixed}`;
  if (score < 0) return `−${fixed}`;
  return fixed;
}

type FramingPercentages = {
  leftPercentage: number;
  centerPercentage: number;
  rightPercentage: number;
};

/** The strongest framing side and its percentage. */
export function getDominantFraming(analysis: FramingPercentages): {
  side: "left" | "center" | "right";
  percentage: number;
} {
  const sides = [
    { side: "left", percentage: analysis.leftPercentage },
    { side: "center", percentage: analysis.centerPercentage },
    { side: "right", percentage: analysis.rightPercentage },
  ] as const;
  return sides.reduce((best, current) => (current.percentage > best.percentage ? current : best));
}

/** "neutral" → "Neutral". */
export function formatLabel(label: string): string {
  return label.charAt(0).toUpperCase() + label.slice(1);
}
