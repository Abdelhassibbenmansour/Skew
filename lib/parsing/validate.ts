import {
  MIN_BODY_CHARS,
  MIN_BODY_PARAGRAPHS,
  MIN_TITLE_CHARS,
  MIN_TITLE_WORDS,
} from "@/lib/limits";
import { toRawText } from "@/lib/parsing/cleanup";
import { isGenericTitle, isOnRejectList } from "@/lib/parsing/reject-list";
import type {
  ArticleRejectionReason,
  ExtractedArticle,
  ParserStrategy,
  SourceContext,
} from "@/lib/parsing/types";
import { isSameSite } from "@/lib/parsing/url";
import type { ArticleInsert } from "@/lib/supabase/types";

const MAX_FUTURE_MS = 24 * 60 * 60 * 1000;
const MAX_LINK_CHAR_RATIO = 0.5;

export type ValidArticle = Omit<ArticleInsert, "source_id">;

export type ValidationResult =
  | { ok: true; article: ValidArticle }
  | { ok: false; reason: ArticleRejectionReason };

type ValidationContext = {
  /** Normalized candidate URL (becomes `original_url`). */
  pageUrl: string;
  source: SourceContext;
  strategy: ParserStrategy;
};

function reject(reason: ArticleRejectionReason): ValidationResult {
  return { ok: false, reason };
}

function isArticleSpecificTitle(title: string, sourceName: string): boolean {
  return (
    title.length >= MIN_TITLE_CHARS &&
    title.split(/\s+/).length >= MIN_TITLE_WORDS &&
    !isGenericTitle(title, sourceName)
  );
}

function isCanonicalAcceptable(canonical: string, ctx: ValidationContext): boolean {
  const url = new URL(canonical);
  const allowedHosts = ctx.strategy.allowedHosts(new URL(ctx.source.listing_url));
  return isSameSite(url, allowedHosts) && !isOnRejectList(url) && ctx.strategy.isArticleUrl(url);
}

/** Article content gate (AGENTS.md §9, §13). */
export function validateArticle(
  extracted: ExtractedArticle,
  ctx: ValidationContext,
): ValidationResult {
  const { title, imageUrl, publishedAt, canonicalUrl, paragraphs } = extracted;

  if (!title) return reject("missing_title");
  if (!isArticleSpecificTitle(title, ctx.source.name)) return reject("generic_title");
  if (!imageUrl) return reject("missing_image");
  if (!publishedAt) return reject("missing_published_date");
  if (Date.parse(publishedAt) - Date.now() > MAX_FUTURE_MS) return reject("future_date");
  if (canonicalUrl && !isCanonicalAcceptable(canonicalUrl, ctx)) {
    return reject("canonical_not_article");
  }
  if (extracted.linkCharRatio > MAX_LINK_CHAR_RATIO) return reject("mostly_links");

  const rawText = toRawText(paragraphs);
  const bodyChars = paragraphs.reduce((sum, p) => sum + p.length, 0);
  if (paragraphs.length < MIN_BODY_PARAGRAPHS && bodyChars < MIN_BODY_CHARS) {
    return reject("thin_body");
  }

  return {
    ok: true,
    article: {
      original_url: ctx.pageUrl,
      canonical_url: canonicalUrl,
      title,
      image_url: imageUrl,
      published_at: publishedAt,
      raw_text: rawText,
    },
  };
}
