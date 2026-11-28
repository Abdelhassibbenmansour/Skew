import { mockHomeArticles } from "@/lib/articles/mock-home-articles";
import type { HomeArticle } from "@/lib/articles/types";

/**
 * Articles for the home page news grid.
 *
 * Contract (kept when this is swapped to a Supabase query): returns analyzed
 * articles only (an `article_analyses` row exists), newest `published_at` first.
 * Currently backed by fictional mock data.
 */
export async function getHomeArticles(): Promise<HomeArticle[]> {
  return [...mockHomeArticles].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );
}
