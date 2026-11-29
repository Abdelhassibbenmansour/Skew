import { cacheLife, cacheTag } from "next/cache";

import { ARTICLES_CACHE_TAG } from "@/lib/articles/home";
import type { ArticleDetail, RelatedArticle } from "@/lib/articles/types";
import { STATIC_ARTICLE_IDS_LIMIT } from "@/lib/limits";
import { toArticleDetail } from "@/lib/supabase/mappers";
import { getAnalyzedArticleById, listAnalyzedArticleIds } from "@/lib/supabase/queries/articles";

/** AGENTS.md §20: related articles are capped at 5. */
export const RELATED_ARTICLES_LIMIT = 5;

/**
 * Placeholder param returned when no analyzed articles exist: Cache Components
 * requires `generateStaticParams` to return at least one param. `0` is never a
 * valid id, so it resolves to `notFound()`.
 */
const PLACEHOLDER_ARTICLE_ID = "0";

const ARTICLE_ID_PATTERN = /^[1-9]\d*$/;

async function getCachedArticleDetail(id: number): Promise<ArticleDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ARTICLES_CACHE_TAG);

  const row = await getAnalyzedArticleById(id);
  return row ? toArticleDetail(row) : null;
}

/**
 * A single analyzed article with its full analysis: `articles` joined with
 * `sources` and `article_analyses`. Null when the id is invalid or the article
 * or its analysis row is missing.
 */
export async function getArticleDetail(id: string): Promise<ArticleDetail | null> {
  if (!ARTICLE_ID_PATTERN.test(id)) return null;
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId)) return null;
  return getCachedArticleDetail(numericId);
}

/** IDs to prerender with `generateStaticParams` (always non-empty). */
export async function getArticleIds(): Promise<string[]> {
  try {
    const ids = await listAnalyzedArticleIds(STATIC_ARTICLE_IDS_LIMIT);
    if (ids.length > 0) return ids.map(String);
  } catch (err) {
    console.warn(
      "[supabase] getArticleIds failed; using placeholder param.",
      err instanceof Error ? err.message : err,
    );
  }
  return [PLACEHOLDER_ARTICLE_ID];
}

/**
 * Up to 5 related articles by embedding similarity.
 *
 * Not available until pgvector and the `embedding` column are added
 * (AGENTS.md §20); until then every article has `hasEmbedding: false` and this
 * returns []. §20 adds `getRelatedArticles(articleId, embedding)` to
 * `lib/supabase/queries/articles.ts`.
 */
export async function getRelatedArticles(articleId: string): Promise<RelatedArticle[]> {
  void articleId;
  return [];
}
