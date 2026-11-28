import { ExternalLink } from "lucide-react";

import { ShareButton } from "@/components/article-detail/share-button";
import { buttonVariants } from "@/components/ui/button";
import { CardMeta } from "@/components/ui/card";
import type { ArticleDetail } from "@/lib/articles/types";
import { formatPublishedDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type ArticleHeaderProps = {
  article: ArticleDetail;
  readMinutes: number;
};

function Divider() {
  return (
    <span aria-hidden className="inline-block h-4 w-px bg-border">
      &nbsp;
    </span>
  );
}

export function ArticleHeader({ article, readMinutes }: ArticleHeaderProps) {
  const publishedDate = formatPublishedDate(article.publishedAt);

  return (
    <header>
      <CardMeta items={publishedDate ? [article.source.name, publishedDate] : [article.source.name]} />
      <h1 className="mt-2 text-h2 md:text-h1">{article.title}</h1>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-body-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-medium text-ink">By {article.source.name}</span>
          <Divider />
          {publishedDate ? (
            <>
              <time dateTime={article.publishedAt} className="text-ink-muted">
                {publishedDate}
              </time>
              <Divider />
            </>
          ) : null}
          <span className="text-ink-muted">{readMinutes} min read</span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={article.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "text", size: "sm" }))}
          >
            Read original
            <ExternalLink aria-hidden strokeWidth={2} />
          </a>
          <Divider />
          <ShareButton title={article.title} />
        </div>
      </div>
    </header>
  );
}
