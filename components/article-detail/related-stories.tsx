import Image from "next/image";
import Link from "next/link";

import type { RelatedArticle } from "@/lib/articles/types";
import { formatPublishedDate } from "@/lib/format";

type RelatedStoriesProps = {
  articles: RelatedArticle[];
};

export function RelatedStories({ articles }: RelatedStoriesProps) {
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="related-stories-heading" className="mt-10 border-t border-divider pt-8">
      <h2 id="related-stories-heading" className="text-h4 font-semibold">
        Related Stories
      </h2>
      <ul className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {articles.map((article) => (
          <li key={article.id}>
            <Link
              href={`/articles/${article.id}`}
              className="group flex gap-4 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-bias-right/40"
            >
              <div className="relative h-18 w-27.5 shrink-0 overflow-hidden rounded-md bg-background-secondary">
                <Image
                  src={article.imageUrl}
                  alt=""
                  fill
                  unoptimized
                  sizes="110px"
                  className="object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-caption text-ink-muted">{article.source.name}</p>
                <h3 className="line-clamp-2 text-body font-semibold text-ink underline-offset-2 group-hover:underline">
                  {article.title}
                </h3>
                <p className="text-caption text-ink-muted">
                  {formatPublishedDate(article.publishedAt)} · {article.readMinutes} min read
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
