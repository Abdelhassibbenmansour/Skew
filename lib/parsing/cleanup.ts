import type { CheerioAPI } from "cheerio";

import { MIN_PARAGRAPH_CHARS, SPLIT_PARAGRAPH_CHARS } from "@/lib/limits";

/** Elements that never belong in article text (AGENTS.md §13). */
const NOISE_ELEMENTS =
  "script, style, noscript, iframe, svg, form, button, nav, header, footer, figure figcaption, template";

/** class / id / data-component fragments marking non-article blocks. */
const NOISE_MARKERS = [
  "ad-slot",
  "advert",
  "newsletter",
  "subscribe",
  "subscription",
  "related",
  "most-read",
  "most-viewed",
  "mostread",
  "share",
  "social",
  "promo",
  "links-block",
  "tag-list",
  "byline",
  "recommend",
  "outbrain",
  "taboola",
];

/** Whole-paragraph boilerplate (share, subscription, load-more, captions, …). */
const BOILERPLATE_LINE =
  /^(share|share this|copy link|load more|read more|follow (us|bbc)|sign up|subscribe|image source|image caption|getty images|watch:|listen:|advertisement|related topics|more on this story)\b/i;

/** Inline JS errors and CSS class dumps. */
function looksLikeCode(text: string): boolean {
  if (/\{[^}]*:[^}]*\}/.test(text) && /[;{}]/.test(text)) return true;
  if ((text.match(/\.[a-z][\w-]+/gi) ?? []).length >= 5) return true;
  return /(undefined is not|cannot read propert|uncaught|javascript is (disabled|required))/i.test(text);
}

/** Remove scripts, styles, ads, newsletter / related / share blocks in place. */
export function removeNoise($: CheerioAPI): void {
  $(NOISE_ELEMENTS).remove();
  $("[class], [id], [data-component], [data-testid]").each((_, element) => {
    const node = $(element);
    const markers = [
      node.attr("class"),
      node.attr("id"),
      node.attr("data-component"),
      node.attr("data-testid"),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (NOISE_MARKERS.some((marker) => markers.includes(marker))) node.remove();
  });
}

function splitIntoSentenceChunks(text: string, sentencesPerChunk = 3): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [text];
  const chunks: string[] = [];
  for (let i = 0; i < sentences.length; i += sentencesPerChunk) {
    chunks.push(sentences.slice(i, i + sentencesPerChunk).join("").trim());
  }
  return chunks.filter(Boolean);
}

/**
 * Normalize raw paragraph texts: collapse whitespace, drop short / boilerplate
 * / code-like lines, dedupe, and split a single oversized paragraph at
 * sentence boundaries.
 */
export function cleanParagraphs(texts: string[]): string[] {
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const raw of texts) {
    const text = raw.replace(/\s+/g, " ").trim();
    if (text.length < MIN_PARAGRAPH_CHARS) continue;
    if (BOILERPLATE_LINE.test(text) || looksLikeCode(text)) continue;
    if (seen.has(text)) continue;
    seen.add(text);
    cleaned.push(text);
  }

  if (cleaned.length === 1 && cleaned[0].length > SPLIT_PARAGRAPH_CHARS) {
    return splitIntoSentenceChunks(cleaned[0]);
  }
  return cleaned;
}

/** `raw_text` format: paragraphs separated by blank lines. */
export function toRawText(paragraphs: string[]): string {
  return paragraphs.join("\n\n");
}
