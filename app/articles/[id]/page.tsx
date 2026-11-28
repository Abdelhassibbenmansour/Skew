import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

import { AiSummaryCard } from "@/components/article-detail/ai-summary-card";
import { ArticleBody } from "@/components/article-detail/article-body";
import { ArticleHeader } from "@/components/article-detail/article-header";
import { BiasAnalysisCard } from "@/components/article-detail/bias-analysis-card";
import { BiasDistributionCard } from "@/components/article-detail/bias-distribution-card";
import { FramingNotesCard } from "@/components/article-detail/framing-notes-card";
import { RelatedStories } from "@/components/article-detail/related-stories";
import { SubscribeCta } from "@/components/article-detail/subscribe-cta";
import { Container } from "@/components/ui/container";
import { getArticleDetail, getArticleIds, getRelatedArticles } from "@/lib/articles/detail";
import { estimateReadMinutes } from "@/lib/format";

export async function generateStaticParams() {
  const ids = await getArticleIds();
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/articles/[id]">): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticleDetail(id);
  if (!article) return { title: "Article not found · biasly News" };

  return {
    title: `${article.title} · biasly News`,
    description: article.analysis.summary.split("\n")[0],
  };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[id]">) {
  await auth.protect();

  const { id } = await params;
  const article = await getArticleDetail(id);
  if (!article) notFound();

  const relatedArticles = article.hasEmbedding ? await getRelatedArticles(article.id) : [];
  const readMinutes = estimateReadMinutes(article.rawText);

  return (
    <main className="flex-1">
      <Container className="py-8 md:py-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <article className="min-w-0">
            <ArticleHeader article={article} readMinutes={readMinutes} />

            <figure className="mt-6">
              <div className="relative aspect-video overflow-hidden rounded-md bg-background-secondary">
                <Image
                  src={article.imageUrl}
                  alt={article.title}
                  fill
                  unoptimized
                  priority
                  sizes="(min-width: 1024px) 820px, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2 text-caption text-ink-muted">
                Image: {article.source.name}
              </figcaption>
            </figure>

            <BiasDistributionCard analysis={article.analysis} />
            <ArticleBody rawText={article.rawText} />
            <RelatedStories articles={relatedArticles} />
          </article>

          <aside aria-label="AI analysis" className="flex flex-col gap-6 lg:self-start">
            <BiasAnalysisCard analysis={article.analysis} />
            <AiSummaryCard analysis={article.analysis} analyzedAt={article.analyzedAt} />
            <FramingNotesCard analysis={article.analysis} />
          </aside>
        </div>

        <SubscribeCta />
      </Container>
    </main>
  );
}
