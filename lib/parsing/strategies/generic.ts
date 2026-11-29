import { isOnRejectList } from "@/lib/parsing/reject-list";
import { stripWww } from "@/lib/parsing/url";
import type { ParserStrategy } from "@/lib/parsing/types";

const DATE_PATH = /\/\d{4}\/\d{2}\/(?:\d{2}\/)?/;
const NUMERIC_ID = /\d{6,}/;
const MIN_SLUG_WORDS = 4;

function hasLongSlug(path: string): boolean {
  const last = path.split("/").filter(Boolean).pop() ?? "";
  return last.replace(/\.[a-z]+$/i, "").split("-").filter(Boolean).length >= MIN_SLUG_WORDS;
}

/**
 * Conservative default for sources without a dedicated strategy. Keeps only
 * URLs that clearly look like article detail pages; uncertain → reject.
 */
export const genericStrategy: ParserStrategy = {
  name: "generic",
  allowedHosts(listingUrl) {
    const bare = stripWww(listingUrl.hostname);
    return [bare, `www.${bare}`];
  },
  isArticleUrl(url) {
    const segments = url.pathname.split("/").filter(Boolean);
    if (segments.length < 2 && !hasLongSlug(url.pathname)) return false;
    if (isOnRejectList(url)) return false;
    return DATE_PATH.test(url.pathname) || hasLongSlug(url.pathname) || NUMERIC_ID.test(url.pathname);
  },
  storyCardSelector: "main a[href], article a[href]",
  cardSelector: null,
  headlineSelector: null,
  bodySelector: null,
};
