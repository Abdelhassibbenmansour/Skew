import { framingTextClass } from "@/components/article-detail/framing";
import { SidebarCard } from "@/components/article-detail/sidebar-card";
import type { ArticleDetail } from "@/lib/articles/types";
import {
  formatConfidence,
  formatLabel,
  formatSentimentScore,
  getDominantFraming,
} from "@/lib/format";
import { cn } from "@/lib/utils";

type BiasAnalysisCardProps = {
  analysis: ArticleDetail["analysis"];
};

const rows = [
  { key: "left", label: "Left", valueClass: "text-bias-left", barClass: "bg-bias-left" },
  { key: "center", label: "Center", valueClass: "text-ink", barClass: "bg-ink-muted/40" },
  { key: "right", label: "Right", valueClass: "text-bias-right", barClass: "bg-bias-right" },
] as const;

function overallFraming(analysis: ArticleDetail["analysis"]): { text: string; className: string } {
  const { biasLabel } = analysis;

  if (biasLabel === "left" || biasLabel === "center" || biasLabel === "right") {
    const percentage = analysis[`${biasLabel}Percentage`];
    return { text: `${formatLabel(biasLabel)} ${percentage}%`, className: framingTextClass(biasLabel) };
  }

  const dominant = getDominantFraming(analysis);
  return {
    text: `${formatLabel(biasLabel)} · ${formatLabel(dominant.side)} ${dominant.percentage}%`,
    className: "text-ink",
  };
}

export function BiasAnalysisCard({ analysis }: BiasAnalysisCardProps) {
  const overall = overallFraming(analysis);
  const details = [
    analysis.confidence !== null ? `Confidence ${formatConfidence(analysis.confidence)}` : null,
    `Sentiment: ${formatLabel(analysis.sentimentLabel)} (${formatSentimentScore(analysis.sentimentScore)})`,
  ].filter(Boolean);

  return (
    <SidebarCard title="Bias Analysis" info={analysis.disclaimer}>
      <p className="text-body-sm font-semibold">Overall framing (AI-estimated)</p>
      <p className={cn("mt-1 text-h2 font-semibold", overall.className)}>{overall.text}</p>
      <p className="mt-1 text-body-sm text-ink-muted">{details.join(" · ")}</p>

      <dl className="mt-4 divide-y divide-divider border-t border-divider">
        {rows.map((row) => {
          const value = analysis[`${row.key}Percentage`];
          return (
            <div key={row.key} className="grid grid-cols-[1fr_auto_96px] items-center gap-3 py-3 text-body-sm">
              <dt>{row.label}</dt>
              <dd className={cn("font-medium tabular-nums", row.valueClass)}>{value}%</dd>
              <dd aria-hidden className="h-1.5 overflow-hidden rounded-full bg-background-secondary">
                <div className={cn("h-full rounded-full", row.barClass)} style={{ width: `${value}%` }} />
              </dd>
            </div>
          );
        })}
      </dl>

      <p className="mt-4 text-body-sm text-ink-muted">{analysis.disclaimer}</p>
    </SidebarCard>
  );
}
