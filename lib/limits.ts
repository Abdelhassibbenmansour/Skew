/** Centralized data limits (AGENTS.md §21: centralized limits). */

/** Max cards on the home news grid. */
export const HOME_ARTICLES_LIMIT = 24;

/** Article detail pages prerendered via `generateStaticParams`. */
export const STATIC_ARTICLE_IDS_LIMIT = 20;

/** Max URLs per `.in()` filter for the URL existence check (AGENTS.md §9). */
export const URL_IN_FILTER_CHUNK_SIZE = 15;

/** Max rows returned when listing logs. */
export const LOGS_LIST_LIMIT = 100;

// --- Scraping (AGENTS.md §9, §16) ------------------------------------------

/** Valid articles inserted per source when the request gives no limit. */
export const DEFAULT_ARTICLES_PER_SOURCE = 5;

/** Max `perSourceLimit` accepted by `POST /api/scrape`. */
export const MAX_ARTICLES_PER_SOURCE = 20;

/** Detail pages attempted per source = perSourceLimit × this (caps Oxylabs cost). */
export const DETAIL_ATTEMPTS_MULTIPLIER = 3;

/** Detail pages scraped in parallel within one source. */
export const DETAIL_SCRAPE_CONCURRENCY = 3;

/** Client timeout for one Oxylabs Realtime request. */
export const OXYLABS_TIMEOUT_MS = 120_000;

/** Delay before the single retry on 429 / 5xx / network errors. */
export const OXYLABS_RETRY_DELAY_MS = 2_000;

// --- Article validation (AGENTS.md §13) ------------------------------------

/** Paragraphs shorter than this (after cleanup) are dropped as noise. */
export const MIN_PARAGRAPH_CHARS = 40;

/** Body passes with at least this many paragraphs… */
export const MIN_BODY_PARAGRAPHS = 3;

/** …or at least this many meaningful characters. */
export const MIN_BODY_CHARS = 900;

/** A single paragraph longer than this is split at sentence boundaries. */
export const SPLIT_PARAGRAPH_CHARS = 1_200;

/** Minimum title length and word count for an article-specific title. */
export const MIN_TITLE_CHARS = 20;
export const MIN_TITLE_WORDS = 4;

/** Minimum visible text for a homepage link to count as a story headline. */
export const MIN_HEADLINE_LINK_CHARS = 20;
