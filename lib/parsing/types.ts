/** Why a candidate URL was dropped before any detail scrape. */
export type CandidateRejectionReason =
  | "invalid_url"
  | "off_site"
  | "homepage_url"
  | "reject_list"
  | "not_article_pattern";

/** Why a scraped detail page failed the article content gate (AGENTS.md §13). */
export type ArticleRejectionReason =
  | "missing_title"
  | "generic_title"
  | "missing_image"
  | "missing_published_date"
  | "future_date"
  | "canonical_not_article"
  | "thin_body"
  | "mostly_links";

/** The source fields parsing needs. */
export type SourceContext = {
  name: string;
  listing_url: string;
};

/** Source-specific parsing rules, keyed by `sources.parser_strategy`. */
export type ParserStrategy = {
  name: string;
  /** Hosts whose links count as same-site for this source. */
  allowedHosts(listingUrl: URL): string[];
  /** Strict article-detail URL check; uncertain → false (AGENTS.md §12). */
  isArticleUrl(url: URL): boolean;
  /** Homepage scope for story-card links. */
  storyCardSelector: string;
  /** Card container + headline element used when a card link has no text. */
  cardSelector: string | null;
  headlineSelector: string | null;
  /** Detail-page body paragraphs; null → generic fallbacks. */
  bodySelector: string | null;
};

export type ExtractedArticle = {
  title: string | null;
  canonicalUrl: string | null;
  imageUrl: string | null;
  /** ISO 8601 */
  publishedAt: string | null;
  /** Cleaned body paragraphs. */
  paragraphs: string[];
  /** Share of body characters inside links (0–1). */
  linkCharRatio: number;
};
