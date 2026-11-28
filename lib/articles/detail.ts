import { mockArticleDetails, MOCK_DISCLAIMER, MOCK_MODEL } from "@/lib/articles/mock-article-details";
import { mockHomeArticles } from "@/lib/articles/mock-home-articles";
import type { ArticleDetail, HomeArticle, RelatedArticle } from "@/lib/articles/types";
import { estimateReadMinutes } from "@/lib/format";

/** AGENTS.md §20: related articles are capped at 5. */
export const RELATED_ARTICLES_LIMIT = 5;

function toArticleDetail(article: HomeArticle): ArticleDetail | null {
  const content = mockArticleDetails[article.id];
  if (!content) return null;

  const { analysis } = article;

  return {
    ...article,
    originalUrl: `https://example.com/articles/${article.id}`,
    rawText: content.rawText,
    analyzedAt: content.analyzedAt,
    hasEmbedding: content.hasEmbedding,
    analysis: {
      ...analysis,
      summary: content.summary,
      sentimentScore: content.sentimentScore,
      biasScore: (analysis.rightPercentage - analysis.leftPercentage) / 100,
      framingNotes: content.framingNotes,
      loadedTerms: content.loadedTerms,
      disclaimer: MOCK_DISCLAIMER,
      model: MOCK_MODEL,
    },
  };
}

/**
 * A single analyzed article with its full analysis.
 *
 * Supabase contract: `articles` joined with `sources` and `article_analyses`
 * by id; return null when the article or its analysis row is missing.
 * Currently backed by fictional mock data.
 */
export async function getArticleDetail(id: string): Promise<ArticleDetail | null> {
  const article = mockHomeArticles.find((item) => item.id === id);
  return article ? toArticleDetail(article) : null;
}

/**
 * IDs to prerender with `generateStaticParams`.
 * Supabase contract: most recent analyzed article ids (must be non-empty under
 * Cache Components).
 */
export async function getArticleIds(): Promise<string[]> {
  return mockHomeArticles.map((article) => article.id);
}

function framingDistance(a: HomeArticle["analysis"], b: HomeArticle["analysis"]): number {
  return (
    Math.abs(a.leftPercentage - b.leftPercentage) +
    Math.abs(a.centerPercentage - b.centerPercentage) +
    Math.abs(a.rightPercentage - b.rightPercentage)
  );
}

/**
 * Up to 5 related articles.
 *
 * Supabase/pgvector contract (AGENTS.md §20): order `article_analyses` by
 * `embedding <=> current embedding`, only rows with a non-null embedding and an
 * analyzed article, excluding the current id, limit 5. Returns [] when the
 * current article has no embedding. Mock: nearest framing percentages.
 */
export async function getRelatedArticles(articleId: string): Promise<RelatedArticle[]> {
  const current = await getArticleDetail(articleId);
  if (!current?.hasEmbedding) return [];

  return mockHomeArticles
    .filter((article) => article.id !== articleId && mockArticleDetails[article.id]?.hasEmbedding)
    .map((article) => ({ article, distance: framingDistance(current.analysis, article.analysis) }))
    .sort((a, b) => a.distance - b.distance || a.article.id.localeCompare(b.article.id))
    .slice(0, RELATED_ARTICLES_LIMIT)
    .map(({ article }) => ({
      id: article.id,
      title: article.title,
      imageUrl: article.imageUrl,
      publishedAt: article.publishedAt,
      source: article.source,
      readMinutes: estimateReadMinutes(mockArticleDetails[article.id]?.rawText ?? ""),
    }));
}
