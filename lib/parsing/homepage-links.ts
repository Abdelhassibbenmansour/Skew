import * as cheerio from "cheerio";

import { MIN_HEADLINE_LINK_CHARS } from "@/lib/limits";
import { isOnRejectList } from "@/lib/parsing/reject-list";
import type {
  CandidateRejectionReason,
  ParserStrategy,
  SourceContext,
} from "@/lib/parsing/types";
import { isHomepageUrl, isSameSite, normalizeUrl } from "@/lib/parsing/url";

/** Page chrome that never contains story cards (AGENTS.md §11). */
const CHROME_SELECTOR =
  "header, nav, footer, aside, form, [role=navigation], [role=banner], [role=contentinfo]";

export type CandidateLinks = {
  candidates: string[];
  rejected: Array<{ url: string; reason: CandidateRejectionReason }>;
};

function collapse(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Story-card links from a source homepage. Only links with headline-length
 * text (own text, aria-label, or the card's headline) inside the strategy's
 * story-card scope are considered, then filtered by site and article checks.
 */
export function extractCandidateLinks(
  html: string,
  source: SourceContext,
  strategy: ParserStrategy,
): CandidateLinks {
  const $ = cheerio.load(html);
  $(CHROME_SELECTOR).remove();

  const listingUrl = new URL(source.listing_url);
  const allowedHosts = strategy.allowedHosts(listingUrl);
  const headlineUrls = new Set<string>();
  const rejected = new Map<string, CandidateRejectionReason>();

  $(strategy.storyCardSelector).each((_, element) => {
    const link = $(element);
    const href = link.attr("href");
    if (!href) return;

    const normalized = normalizeUrl(href, source.listing_url);
    if (!normalized) return;

    let text = collapse(link.text()) || collapse(link.attr("aria-label") ?? "");
    if (!text && strategy.cardSelector && strategy.headlineSelector) {
      text = collapse(link.closest(strategy.cardSelector).find(strategy.headlineSelector).first().text());
    }
    if (text.length < MIN_HEADLINE_LINK_CHARS) return;

    const url = new URL(normalized);
    let reason: CandidateRejectionReason | null = null;
    if (!isSameSite(url, allowedHosts)) reason = "off_site";
    else if (isHomepageUrl(url, listingUrl)) reason = "homepage_url";
    else if (isOnRejectList(url)) reason = "reject_list";
    else if (!strategy.isArticleUrl(url)) reason = "not_article_pattern";

    if (reason) rejected.set(normalized, reason);
    else headlineUrls.add(normalized);
  });

  for (const url of headlineUrls) rejected.delete(url);

  return {
    candidates: [...headlineUrls],
    rejected: [...rejected].map(([url, reason]) => ({ url, reason })),
  };
}
