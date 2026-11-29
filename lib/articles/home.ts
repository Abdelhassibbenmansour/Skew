import { cacheLife, cacheTag } from "next/cache";

import type { HomeArticle } from "@/lib/articles/types";
import { HOME_ARTICLES_LIMIT } from "@/lib/limits";
import { toHomeArticle } from "@/lib/supabase/mappers";
import { listAnalyzedArticles } from "@/lib/supabase/queries/articles";

/** Cache tag for stored article data; pipeline routes revalidate it. */
export const ARTICLES_CACHE_TAG = "articles";

/**
 * Articles for the home page news grid: analyzed articles only (an
 * `article_analyses` row exists), newest `published_at` first.
 */
export async function getHomeArticles(): Promise<HomeArticle[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ARTICLES_CACHE_TAG);

  const rows = await listAnalyzedArticles(HOME_ARTICLES_LIMIT);
  return rows.map(toHomeArticle).filter((article): article is HomeArticle => article !== null);
}
