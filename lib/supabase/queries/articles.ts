import "server-only";

import { URL_IN_FILTER_CHUNK_SIZE } from "@/lib/limits";
import { getServiceRoleClient } from "@/lib/supabase/server";
import type {
  ArticleAnalysisRow,
  ArticleInsert,
  ArticleRow,
  SourceRow,
} from "@/lib/supabase/types";

/*
 * Analyzed articles = an `article_analyses` row exists (`!inner` join) AND
 * `analyzed_at` is set (AGENTS.md §19). Never filter on the joined table with
 * `.eq('table.column', …)` (AGENTS.md §21).
 */

const HOME_ARTICLE_SELECT = `
  id, title, image_url, published_at,
  sources ( name, logo_url ),
  article_analyses!inner (
    sentiment_label, bias_label,
    left_percentage, center_percentage, right_percentage,
    confidence
  )
` as const;

const ARTICLE_DETAIL_SELECT = `
  id, title, image_url, published_at, original_url, raw_text, analyzed_at,
  sources ( name, logo_url ),
  article_analyses!inner (
    summary, sentiment_score, sentiment_label, bias_label, bias_score,
    left_percentage, center_percentage, right_percentage,
    confidence, framing_notes, loaded_terms, disclaimer, model
  )
` as const;

type SourceSummary = Pick<SourceRow, "name" | "logo_url">;

export type HomeArticleRecord = Pick<ArticleRow, "id" | "title" | "image_url" | "published_at"> & {
  sources: SourceSummary | null;
  article_analyses: Pick<
    ArticleAnalysisRow,
    | "sentiment_label"
    | "bias_label"
    | "left_percentage"
    | "center_percentage"
    | "right_percentage"
    | "confidence"
  > | null;
};

export type ArticleDetailRecord = Pick<
  ArticleRow,
  "id" | "title" | "image_url" | "published_at" | "original_url" | "raw_text" | "analyzed_at"
> & {
  sources: SourceSummary | null;
  article_analyses: Pick<
    ArticleAnalysisRow,
    | "summary"
    | "sentiment_score"
    | "sentiment_label"
    | "bias_label"
    | "bias_score"
    | "left_percentage"
    | "center_percentage"
    | "right_percentage"
    | "confidence"
    | "framing_notes"
    | "loaded_terms"
    | "disclaimer"
    | "model"
  > | null;
};

function queryError(fn: string, message: string): Error {
  return new Error(`[supabase] ${fn}: ${message}`);
}

/** Analyzed articles for the home grid, newest `published_at` first. */
export async function listAnalyzedArticles(limit: number): Promise<HomeArticleRecord[]> {
  const { data, error } = await getServiceRoleClient()
    .from("articles")
    .select(HOME_ARTICLE_SELECT)
    .not("analyzed_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) throw queryError("listAnalyzedArticles", error.message);
  return data;
}

/** One analyzed article with its full analysis, or null when missing. */
export async function getAnalyzedArticleById(id: number): Promise<ArticleDetailRecord | null> {
  const { data, error } = await getServiceRoleClient()
    .from("articles")
    .select(ARTICLE_DETAIL_SELECT)
    .eq("id", id)
    .not("analyzed_at", "is", null)
    .maybeSingle();

  if (error) throw queryError("getAnalyzedArticleById", error.message);
  return data;
}

/** Most recent analyzed article ids. */
export async function listAnalyzedArticleIds(limit: number): Promise<number[]> {
  const { data, error } = await getServiceRoleClient()
    .from("articles")
    .select("id, article_analyses!inner ( id )")
    .not("analyzed_at", "is", null)
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) throw queryError("listAnalyzedArticleIds", error.message);
  return data.map((row) => row.id);
}

// --- Scrape pipeline writes and dedupe (AGENTS.md §9, §10) ------------------

const UNIQUE_VIOLATION = "23505";

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

/**
 * URL existence check: which of `urls` are already stored as an article's
 * `original_url` or `canonical_url`. Queries in chunks of at most 15 URLs per
 * `.in()` filter.
 */
export async function findExistingArticleUrls(urls: string[]): Promise<Set<string>> {
  const existing = new Set<string>();
  const unique = [...new Set(urls)];
  if (unique.length === 0) return existing;

  const client = getServiceRoleClient();
  for (const urlChunk of chunk(unique, URL_IN_FILTER_CHUNK_SIZE)) {
    for (const column of ["original_url", "canonical_url"] as const) {
      const { data, error } = await client
        .from("articles")
        .select("original_url, canonical_url")
        .in(column, urlChunk);
      if (error) throw queryError("findExistingArticleUrls", error.message);
      for (const row of data) {
        existing.add(row.original_url);
        if (row.canonical_url) existing.add(row.canonical_url);
      }
    }
  }
  return existing;
}

/** Append one article. A unique-constraint hit is a duplicate, not an error. */
export async function insertArticle(row: ArticleInsert): Promise<"inserted" | "duplicate"> {
  const { error } = await getServiceRoleClient().from("articles").insert(row);
  if (!error) return "inserted";
  if (error.code === UNIQUE_VIOLATION) return "duplicate";
  throw queryError("insertArticle", error.message);
}
