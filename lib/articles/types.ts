export type SentimentLabel = "positive" | "neutral" | "negative";

export type BiasLabel = "left" | "center" | "right" | "mixed" | "unclear";

/**
 * View model for a home page news card. Mirrors the future join of
 * `articles` + `sources` + `article_analyses` so the data source can be swapped
 * without UI changes.
 */
export type HomeArticle = {
  id: string;
  title: string;
  imageUrl: string;
  /** ISO 8601 */
  publishedAt: string;
  source: {
    name: string;
    logoUrl: string | null;
  };
  analysis: {
    sentimentLabel: SentimentLabel;
    biasLabel: BiasLabel;
    leftPercentage: number;
    centerPercentage: number;
    rightPercentage: number;
    /** 0–1, null when unavailable */
    confidence: number | null;
  };
};

/** Full article + analysis for the news details page. */
export type ArticleDetail = Omit<HomeArticle, "analysis"> & {
  originalUrl: string;
  /** Cleaned article text; paragraphs separated by blank lines. */
  rawText: string;
  /** ISO 8601 */
  analyzedAt: string;
  /** Whether `article_analyses.embedding` is set (drives Related Stories). */
  hasEmbedding: boolean;
  analysis: HomeArticle["analysis"] & {
    /** Neutral summary; one key point per line. */
    summary: string;
    /** −1 to 1 */
    sentimentScore: number;
    /** −1 to 1, (right − left) / 100 */
    biasScore: number;
    framingNotes: string;
    loadedTerms: string[];
    disclaimer: string;
    model: string;
  };
};

export type RelatedArticle = Pick<
  HomeArticle,
  "id" | "title" | "imageUrl" | "publishedAt" | "source"
> & {
  readMinutes: number;
};
