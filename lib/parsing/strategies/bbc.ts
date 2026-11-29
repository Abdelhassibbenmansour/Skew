import { isOnRejectList } from "@/lib/parsing/reject-list";
import type { ParserStrategy } from "@/lib/parsing/types";

/** Current article ids (`/news/articles/c862pnqlx73wo`) and legacy numeric ids. */
const ARTICLE_PATHS = [/^\/news\/articles\/[a-z0-9]{8,}$/i, /^\/news\/[a-z0-9-]+-\d{7,}$/i];

const REJECTED_PREFIXES = [
  "/sport",
  "/news/live",
  "/news/videos",
  "/news/av",
  "/news/topics",
  "/iplayer",
  "/sounds",
  "/weather",
  "/programmes",
  "/reel",
  "/future",
  "/travel",
  "/worklife",
  "/culture",
  "/newsletters",
];

/**
 * BBC News. Verified against live HTML on 2026-11-29:
 * - homepage story cards are `[data-testid$="-card"]` (e.g. `london-card`) with
 *   headline text in `[data-testid="card-headline"]`; image-only card links
 *   have no text of their own.
 * - article pages carry JSON-LD `ReportageNewsArticle` (headline,
 *   datePublished, image, url), `og:image`, `link[rel=canonical]`, and body
 *   paragraphs in `[data-component="text-block"] p`.
 */
export const bbcStrategy: ParserStrategy = {
  name: "bbc",
  allowedHosts: () => ["www.bbc.com", "www.bbc.co.uk"],
  isArticleUrl(url) {
    const path = url.pathname;
    if (REJECTED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
      return false;
    }
    if (isOnRejectList(url)) return false;
    return ARTICLE_PATHS.some((pattern) => pattern.test(path));
  },
  storyCardSelector: 'main [data-testid$="-card"] a[href]',
  cardSelector: '[data-testid$="-card"]',
  headlineSelector: '[data-testid="card-headline"]',
  bodySelector: '[data-component="text-block"] p',
};
