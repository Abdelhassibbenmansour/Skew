import "server-only";

import { DETAIL_ATTEMPTS_MULTIPLIER, DETAIL_SCRAPE_CONCURRENCY } from "@/lib/limits";
import { fetchPageHtml } from "@/lib/oxylabs/client";
import { extractArticle } from "@/lib/parsing/article";
import { extractCandidateLinks } from "@/lib/parsing/homepage-links";
import { getParserStrategy } from "@/lib/parsing/strategies";
import type { ParserStrategy } from "@/lib/parsing/types";
import { validateArticle } from "@/lib/parsing/validate";
import { ScrapeRunLogger } from "@/lib/pipeline/run-logger";
import type { ScrapeSummary, ScrapeTrigger, SourceRunResult } from "@/lib/pipeline/types";
import { findExistingArticleUrls, insertArticle } from "@/lib/supabase/queries/articles";
import type { ActiveSource } from "@/lib/supabase/queries/sources";

/** Where homepage HTML comes from: live Oxylabs fetch (manual) or job results (scheduler). */
export type HomepageHtmlProvider = (source: ActiveSource) => Promise<string>;

export type ScrapePipelineInput = {
  sources: ActiveSource[];
  perSourceLimit: number;
  getHomepageHtml: HomepageHtmlProvider;
  trigger: ScrapeTrigger;
};

/** Manual scraping: fetch the stored homepage URL live through Oxylabs. */
export const fetchHomepageLive: HomepageHtmlProvider = async (source) =>
  (await fetchPageHtml(source.listing_url)).html;

type DetailOutcome = "inserted" | "duplicate" | "rejected" | "failed";

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function scrapeDetail(
  url: string,
  source: ActiveSource,
  strategy: ParserStrategy,
  known: Set<string>,
  log: ScrapeRunLogger,
): Promise<DetailOutcome> {
  let html: string;
  try {
    html = (await fetchPageHtml(url)).html;
  } catch (err) {
    log.warn(`Detail fetch failed: ${url} (${errorMessage(err)})`);
    log.add("articlesFailed");
    log.reason("detail_fetch_failed");
    return "failed";
  }
  log.add("detailPagesScraped");

  const result = validateArticle(extractArticle(html, url, strategy), {
    pageUrl: url,
    source,
    strategy,
  });
  if (!result.ok) {
    log.add("articlesRejected");
    log.reason(result.reason);
    return "rejected";
  }

  const { canonical_url: canonical } = result.article;
  if (canonical && canonical !== url && known.has(canonical)) {
    log.add("duplicatesSkipped");
    return "duplicate";
  }

  try {
    const outcome = await insertArticle({ ...result.article, source_id: source.id });
    if (outcome === "duplicate") {
      log.add("duplicatesSkipped");
      return "duplicate";
    }
  } catch (err) {
    log.warn(`Insert failed: ${url} (${errorMessage(err)})`);
    log.add("articlesFailed");
    log.reason("insert_failed");
    return "failed";
  }

  known.add(url);
  if (canonical) known.add(canonical);
  log.add("articlesInserted");
  return "inserted";
}

async function scrapeSource(
  source: ActiveSource,
  perSourceLimit: number,
  getHomepageHtml: HomepageHtmlProvider,
  log: ScrapeRunLogger,
): Promise<SourceRunResult> {
  log.info(`— ${source.name}: started`);
  const strategy = getParserStrategy(source.parser_strategy);

  const html = await getHomepageHtml(source);
  log.info(`${source.name}: homepage fetched (${Math.round(html.length / 1024)} KB)`);

  const { candidates, rejected } = extractCandidateLinks(html, source, strategy);
  log.add("candidatesFound", candidates.length + rejected.length);
  log.add("candidatesRejected", rejected.length);
  for (const { reason } of rejected) log.reason(reason);
  log.info(`${source.name}: ${candidates.length} candidate links found`);
  log.info(`${source.name}: ${rejected.length} candidates rejected before detail scrape`);

  const known = await findExistingArticleUrls(candidates);
  const fresh = candidates.filter((url) => !known.has(url));
  log.add("duplicatesSkipped", candidates.length - fresh.length);
  log.info(`${source.name}: ${candidates.length - fresh.length} duplicates skipped`);

  const maxAttempts = perSourceLimit * DETAIL_ATTEMPTS_MULTIPLIER;
  let inserted = 0;
  let attempts = 0;
  let rejectedCount = 0;

  while (inserted < perSourceLimit && attempts < maxAttempts && attempts < fresh.length) {
    const waveSize = Math.min(
      DETAIL_SCRAPE_CONCURRENCY,
      perSourceLimit - inserted,
      maxAttempts - attempts,
      fresh.length - attempts,
    );
    const wave = fresh.slice(attempts, attempts + waveSize);
    attempts += wave.length;

    const outcomes = await Promise.all(
      wave.map((url) => scrapeDetail(url, source, strategy, known, log)),
    );
    inserted += outcomes.filter((o) => o === "inserted").length;
    rejectedCount += outcomes.filter((o) => o === "rejected").length;
  }

  log.info(`${source.name}: ${attempts} detail pages attempted`);
  log.info(`${source.name}: ${inserted} articles inserted`);
  log.info(`${source.name}: ${rejectedCount} articles rejected after validation`);
  return { source: source.name, inserted, error: null };
}

/**
 * Scrape-to-insert pipeline (AGENTS.md §9). Shared by manual scraping and the
 * scheduler; they differ only in `getHomepageHtml` and `trigger`. Append-only.
 */
export async function runScrapePipeline(input: ScrapePipelineInput): Promise<ScrapeSummary> {
  const log = new ScrapeRunLogger(input.trigger);
  await log.started(
    input.sources.map((s) => s.name),
    input.perSourceLimit,
  );

  for (const source of input.sources) {
    let result: SourceRunResult;
    try {
      result = await scrapeSource(source, input.perSourceLimit, input.getHomepageHtml, log);
    } catch (err) {
      result = { source: source.name, inserted: 0, error: errorMessage(err) };
    }
    await log.sourceFinished(result);
  }

  return log.finish();
}
