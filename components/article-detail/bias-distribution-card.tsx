import { Info } from "lucide-react";

import { BiasMeter } from "@/components/ui/bias-meter";
import type { ArticleDetail } from "@/lib/articles/types";
import { formatConfidence } from "@/lib/format";

type BiasDistributionCardProps = {
  analysis: ArticleDetail["analysis"];
};

export function BiasDistributionCard({ analysis }: BiasDistributionCardProps) {
  return (
    <section
      aria-labelledby="bias-distribution-heading"
      className="mt-6 rounded-lg border border-border bg-white p-4"
    >
      <div className="flex items-center gap-2">
        <h2 id="bias-distribution-heading" className="text-body-sm font-semibold tracking-normal">
          Bias Distribution
        </h2>
        <span title={analysis.disclaimer} className="text-ink-muted">
          <Info aria-label={analysis.disclaimer} className="size-4" strokeWidth={2} />
        </span>
      </div>
      <BiasMeter
        className="mt-3"
        left={analysis.leftPercentage}
        center={analysis.centerPercentage}
        right={analysis.rightPercentage}
      />
      <p className="mt-3 text-body-sm font-medium">
        AI-estimated
        {analysis.confidence !== null ? ` · Confidence ${formatConfidence(analysis.confidence)}` : ""}
      </p>
    </section>
  );
}
