/** Centralized data limits (AGENTS.md §21: centralized limits). */

/** Max cards on the home news grid. */
export const HOME_ARTICLES_LIMIT = 24;

/** Article detail pages prerendered via `generateStaticParams`. */
export const STATIC_ARTICLE_IDS_LIMIT = 20;

/** Max URLs per `.in()` filter for the URL existence check (AGENTS.md §9). */
export const URL_IN_FILTER_CHUNK_SIZE = 15;

/** Max rows returned when listing logs. */
export const LOGS_LIST_LIMIT = 100;
