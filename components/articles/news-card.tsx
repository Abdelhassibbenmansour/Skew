import Image from "next/image";
import Link from "next/link";
import { Info } from "lucide-react";

import { BiasMeter } from "@/components/ui/bias-meter";
import { CardMeta } from "@/components/ui/card";
import type { HomeArticle } from "@/lib/articles/types";
import { formatConfidence, formatLabel, formatPublishedDate } from "@/lib/format";

const AI_DISCLAIMER = "Framing percentages are AI-estimated, not objective truth.";

type NewsCardProps = {
  article: HomeArticle;
  /** Set for above-the-fold cards. */
  priority?: boolean;
};

export function NewsCard({ article, priority = false }: NewsCardProps) {
  const { analysis } = article;
  const publishedDate = formatPublishedDate(article.publishedAt);

  return (
    <Link
      href={`/articles/${article.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white shadow-sm transition-shadow duration-150 outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-bias-right/40"
    >
      <article className="flex h-full flex-col">
        <div className="relative aspect-video w-full bg-background-secondary">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            unoptimized
            priority={priority}
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
          <span
            title={AI_DISCLAIMER}
            className="absolute top-3 right-3 rounded-full bg-ink/40 p-0.5 text-white"
          >
            <Info aria-hidden className="size-5" strokeWidth={2} />
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <CardMeta items={publishedDate ? [article.source.name, publishedDate] : [article.source.name]} />

          <h3 className="line-clamp-3 text-h3 text-ink underline-offset-2 group-hover:underline">
            {article.title}
          </h3>

          <div className="mt-auto flex flex-col gap-3 pt-1">
            <BiasMeter
              size="sm"
              left={analysis.leftPercentage}
              center={analysis.centerPercentage}
              right={analysis.rightPercentage}
            />
            <dl className="flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-ink-muted">
              <div className="flex gap-1">
                <dt>AI-estimated framing:</dt>
                <dd className="font-medium text-ink">{formatLabel(analysis.biasLabel)}</dd>
              </div>
              <div className="flex gap-1">
                <dt>Sentiment:</dt>
                <dd className="font-medium text-ink">{formatLabel(analysis.sentimentLabel)}</dd>
              </div>
              {analysis.confidence !== null ? (
                <div className="flex gap-1">
                  <dt>Confidence:</dt>
                  <dd className="font-medium text-ink">{formatConfidence(analysis.confidence)}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </article>
    </Link>
  );
}
