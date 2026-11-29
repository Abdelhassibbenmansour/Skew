import "server-only";

import type {
  RejectionReason,
  ScrapeSummary,
  ScrapeTrigger,
  SourceRunResult,
} from "@/lib/pipeline/types";
import { writeLog } from "@/lib/supabase/queries/logs";

type Counter =
  | "candidatesFound"
  | "candidatesRejected"
  | "duplicatesSkipped"
  | "detailPagesScraped"
  | "articlesInserted"
  | "articlesRejected"
  | "articlesFailed";

/** Console progress + summary for one scrape run; persists key events to `logs`. */
export class ScrapeRunLogger {
  private readonly startedAt = Date.now();
  private readonly counts: Record<Counter, number> = {
    candidatesFound: 0,
    candidatesRejected: 0,
    duplicatesSkipped: 0,
    detailPagesScraped: 0,
    articlesInserted: 0,
    articlesRejected: 0,
    articlesFailed: 0,
  };
  private readonly reasons: Partial<Record<RejectionReason, number>> = {};
  private readonly perSource: SourceRunResult[] = [];

  constructor(private readonly trigger: ScrapeTrigger) {}

  info(message: string): void {
    console.info(`[scrape] ${message}`);
  }

  warn(message: string): void {
    console.warn(`[scrape] ${message}`);
  }

  add(counter: Counter, amount = 1): void {
    this.counts[counter] += amount;
  }

  reason(reason: RejectionReason, amount = 1): void {
    this.reasons[reason] = (this.reasons[reason] ?? 0) + amount;
  }

  async started(sourceNames: string[], perSourceLimit: number): Promise<void> {
    this.info(`Scrape started (${this.trigger}), ${perSourceLimit} per source`);
    this.info(`Selected sources: ${sourceNames.join(", ")}`);
    await writeLog({
      level: "info",
      scope: "scrape",
      message: "Scrape started",
      context: { trigger: this.trigger, sources: sourceNames, perSourceLimit },
    });
  }

  async sourceFinished(result: SourceRunResult): Promise<void> {
    this.perSource.push(result);
    if (!result.error) return;
    this.warn(`Source error — ${result.source}: ${result.error}`);
    await writeLog({
      level: "error",
      scope: "scrape",
      message: `Source failed: ${result.source}`,
      context: { trigger: this.trigger, source: result.source, error: result.error },
    });
  }

  async finish(): Promise<ScrapeSummary> {
    const errored = this.perSource.filter((s) => s.error).length;
    const status: ScrapeSummary["status"] =
      this.perSource.length > 0 && errored === this.perSource.length
        ? "failed"
        : errored > 0
          ? "completed_with_errors"
          : "completed";

    const summary: ScrapeSummary = {
      status,
      trigger: this.trigger,
      sourcesChecked: this.perSource.length,
      ...this.counts,
      durationMs: Date.now() - this.startedAt,
      rejectionReasons: { ...this.reasons },
      perSource: [...this.perSource],
    };

    this.info(status === "failed" ? "Scrape failed" : "Scrape completed");
    console.log("[scrape] Summary:", summary);
    await writeLog({
      level: status === "completed" ? "info" : status === "failed" ? "error" : "warn",
      scope: "scrape",
      message: `Scrape ${status}`,
      context: summary,
    });
    return summary;
  }
}
