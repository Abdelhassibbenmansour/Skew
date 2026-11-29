import * as cheerio from "cheerio";
import type { CheerioAPI } from "cheerio";

import { cleanParagraphs, removeNoise } from "@/lib/parsing/cleanup";
import type { ExtractedArticle, ParserStrategy } from "@/lib/parsing/types";
import { normalizeUrl } from "@/lib/parsing/url";

type JsonObject = Record<string, unknown>;

const GENERIC_BODY_SELECTORS = ["article p", "main p", "[itemprop=articleBody] p", "body p"];

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function isArticleType(type: unknown): boolean {
  const types = Array.isArray(type) ? type : [type];
  return types.some((t) => typeof t === "string" && /Article$/.test(t));
}

/** First Article-like JSON-LD object (supports arrays and `@graph`). */
function findJsonLdArticle($: CheerioAPI): JsonObject | null {
  for (const element of $('script[type="application/ld+json"]').toArray()) {
    let parsed: unknown;
    try {
      parsed = JSON.parse($(element).text());
    } catch {
      continue;
    }
    const queue: unknown[] = Array.isArray(parsed) ? [...parsed] : [parsed];
    while (queue.length > 0) {
      const item = queue.shift();
      if (!isObject(item)) continue;
      if (isArticleType(item["@type"])) return item;
      if (Array.isArray(item["@graph"])) queue.push(...item["@graph"]);
    }
  }
  return null;
}

function jsonLdImage(value: unknown): string | null {
  if (typeof value === "string") return asString(value);
  if (Array.isArray(value)) return jsonLdImage(value[0]);
  if (isObject(value)) return asString(value.url) ?? asString(value.contentUrl);
  return null;
}

function meta($: CheerioAPI, key: string): string | null {
  return asString($(`meta[property="${key}"], meta[name="${key}"], meta[itemprop="${key}"]`).first().attr("content"));
}

function toIsoDate(value: string | null): string | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

function toAbsoluteHttps(value: string | null, base: string): string | null {
  if (!value) return null;
  const normalized = normalizeUrl(value, base);
  if (!normalized) return null;
  return normalized.replace(/^http:/, "https:");
}

function bodyParagraphElements($: CheerioAPI, strategy: ParserStrategy) {
  const selectors = strategy.bodySelector
    ? [strategy.bodySelector, ...GENERIC_BODY_SELECTORS]
    : GENERIC_BODY_SELECTORS;
  for (const selector of selectors) {
    const elements = $(selector);
    if (elements.length > 0) return elements;
  }
  return $([]);
}

/** Pull title, canonical, image, date, and cleaned body from a detail page. */
export function extractArticle(
  html: string,
  pageUrl: string,
  strategy: ParserStrategy,
): ExtractedArticle {
  const $ = cheerio.load(html);
  const jsonLd = findJsonLdArticle($);

  const title =
    asString(jsonLd?.headline) ?? meta($, "og:title") ?? asString($("h1").first().text());
  const publishedAt = toIsoDate(
    asString(jsonLd?.datePublished) ??
      meta($, "article:published_time") ??
      meta($, "datePublished") ??
      asString($("time[datetime]").first().attr("datetime")),
  );
  const imageUrl = toAbsoluteHttps(
    jsonLdImage(jsonLd?.image) ?? meta($, "og:image") ?? meta($, "twitter:image"),
    pageUrl,
  );
  const canonicalUrl = normalizeUrl($('link[rel="canonical"]').attr("href") ?? "", pageUrl);

  removeNoise($);
  const elements = bodyParagraphElements($, strategy);

  let totalChars = 0;
  let linkChars = 0;
  const texts = elements.toArray().map((element) => {
    const node = $(element);
    const text = node.text();
    totalChars += text.length;
    linkChars += node.find("a").text().length;
    return text;
  });

  return {
    title: title ? title.replace(/\s+/g, " ").trim() : null,
    canonicalUrl,
    imageUrl,
    publishedAt,
    paragraphs: cleanParagraphs(texts),
    linkCharRatio: totalChars > 0 ? linkChars / totalChars : 0,
  };
}
