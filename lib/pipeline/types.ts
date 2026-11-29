import type { ArticleRejectionReason, CandidateRejectionReason } from "@/lib/parsing/types";

export type ScrapeTrigger = "manual" | "scheduler";

/** Every reason a URL can be dropped during a run, grouped in the summary. */
export type RejectionReason =
  | CandidateRejectionReason
  | ArticleRejectionReason
  | "detail_fetch_failed"
  | "insert_failed";

export type SourceRunResult = {
  source: string;
  inserted: number;
  error: string | null;
};

/** Final run summary (AGENTS.md §9 "run logging"). */
export type ScrapeSummary = {
  status: "completed" | "completed_with_errors" | "failed";
  trigger: ScrapeTrigger;
  sourcesChecked: number;
  candidatesFound: number;
  candidatesRejected: number;
  duplicatesSkipped: number;
  detailPagesScraped: number;
  articlesInserted: number;
  articlesRejected: number;
  articlesFailed: number;
  durationMs: number;
  rejectionReasons: Partial<Record<RejectionReason, number>>;
  perSource: SourceRunResult[];
};
