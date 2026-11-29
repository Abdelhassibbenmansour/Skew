import type { ArticleDetail, HomeArticle } from "@/lib/articles/types";
import type { ArticleDetailRecord, HomeArticleRecord } from "@/lib/supabase/queries/articles";

/** PostgREST may return Postgres `numeric` as a string. */
function toNumber(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

/** DB row → home card view model; null when the joined rows are missing. */
export function toHomeArticle(row: HomeArticleRecord): HomeArticle | null {
  const { sources: source, article_analyses: analysis } = row;
  if (!source || !analysis) {
    console.warn(`[supabase] article ${row.id} is missing its source or analysis; skipped.`);
    return null;
  }

  return {
    id: String(row.id),
    title: row.title,
    imageUrl: row.image_url,
    publishedAt: row.published_at,
    source: { name: source.name, logoUrl: source.logo_url },
    analysis: {
      sentimentLabel: analysis.sentiment_label,
      biasLabel: analysis.bias_label,
      leftPercentage: analysis.left_percentage,
      centerPercentage: analysis.center_percentage,
      rightPercentage: analysis.right_percentage,
      confidence: toNumber(analysis.confidence),
    },
  };
}

/** DB row → details page view model; null when joined rows are missing. */
export function toArticleDetail(row: ArticleDetailRecord): ArticleDetail | null {
  const { sources: source, article_analyses: analysis } = row;
  if (!source || !analysis || !row.analyzed_at) {
    console.warn(`[supabase] article ${row.id} is missing its source or analysis; not shown.`);
    return null;
  }

  return {
    id: String(row.id),
    title: row.title,
    imageUrl: row.image_url,
    publishedAt: row.published_at,
    source: { name: source.name, logoUrl: source.logo_url },
    originalUrl: row.original_url,
    rawText: row.raw_text,
    analyzedAt: row.analyzed_at,
    // The embedding column arrives with pgvector (AGENTS.md §20).
    hasEmbedding: false,
    analysis: {
      sentimentLabel: analysis.sentiment_label,
      biasLabel: analysis.bias_label,
      leftPercentage: analysis.left_percentage,
      centerPercentage: analysis.center_percentage,
      rightPercentage: analysis.right_percentage,
      confidence: toNumber(analysis.confidence),
      summary: analysis.summary,
      sentimentScore: toNumber(analysis.sentiment_score),
      biasScore: toNumber(analysis.bias_score),
      framingNotes: analysis.framing_notes,
      loadedTerms: analysis.loaded_terms,
      disclaimer: analysis.disclaimer,
      model: analysis.model,
    },
  };
}
