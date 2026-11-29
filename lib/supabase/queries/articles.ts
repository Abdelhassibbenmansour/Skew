import "server-only";

import { getServiceRoleClient } from "@/lib/supabase/server";
import type { ArticleAnalysisRow, ArticleRow, SourceRow } from "@/lib/supabase/types";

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
