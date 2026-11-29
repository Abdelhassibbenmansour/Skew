/**
 * Hand-maintained Supabase `Database` type. Must match `supabase/schema.sql`
 * exactly (AGENTS.md §7). Shape follows supabase-js generated types.
 *
 * Note: Postgres `numeric` columns are typed as `number`, but PostgREST may
 * return them as strings — always coerce with `Number()` when mapping.
 */
import type { BiasLabel, SentimentLabel } from "@/lib/articles/types";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type LogLevel = "info" | "warn" | "error";
export type LogScope = "scrape" | "analyze" | "scheduler" | "cron" | "system";

type SourcesRow = {
  id: number;
  name: string;
  listing_url: string;
  parser_strategy: string | null;
  is_active: boolean;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
};

type ArticlesRow = {
  id: number;
  source_id: number;
  original_url: string;
  canonical_url: string | null;
  title: string;
  image_url: string;
  published_at: string;
  raw_text: string;
  scraped_at: string;
  analyzed_at: string | null;
  created_at: string;
};

type ArticleAnalysesRow = {
  id: number;
  article_id: number;
  summary: string;
  sentiment_score: number;
  sentiment_label: SentimentLabel;
  bias_label: BiasLabel;
  left_percentage: number;
  center_percentage: number;
  right_percentage: number;
  /** Generated column: (right_percentage − left_percentage) / 100. */
  bias_score: number;
  confidence: number;
  framing_notes: string;
  loaded_terms: string[];
  disclaimer: string;
  model: string;
  created_at: string;
};

type LogsRow = {
  id: number;
  level: LogLevel;
  scope: LogScope;
  message: string;
  context: Json;
  created_at: string;
};

type OxylabsSchedulesRow = {
  id: number;
  source_id: number;
  /** 64-bit Oxylabs id, kept as a digit string (AGENTS.md §18). */
  oxylabs_schedule_id: string;
  cron_expression: string;
  is_active: boolean;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
};

type OxylabsScheduleRunsRow = {
  id: number;
  schedule_id: number;
  oxylabs_run_id: string | null;
  /** 64-bit Oxylabs id, kept as a digit string (AGENTS.md §18). */
  oxylabs_job_id: string;
  result_status: string;
  processed_at: string | null;
  articles_inserted: number;
  error: string | null;
  created_at: string;
};

/** Insert shape: drop identity/generated columns, make defaulted columns optional. */
type InsertOf<Row, Omitted extends keyof Row, Optional extends keyof Row> = Omit<
  Row,
  Omitted | Optional
> &
  Partial<Pick<Row, Optional>>;

type SourcesInsert = InsertOf<
  SourcesRow,
  "id",
  "parser_strategy" | "is_active" | "logo_url" | "created_at" | "updated_at"
>;
type ArticlesInsert = InsertOf<
  ArticlesRow,
  "id",
  "canonical_url" | "scraped_at" | "analyzed_at" | "created_at"
>;
type ArticleAnalysesInsert = InsertOf<
  ArticleAnalysesRow,
  "id" | "bias_score",
  "loaded_terms" | "created_at"
>;
type LogsInsert = InsertOf<LogsRow, "id", "context" | "created_at">;
type OxylabsSchedulesInsert = InsertOf<
  OxylabsSchedulesRow,
  "id",
  "is_active" | "last_synced_at" | "created_at" | "updated_at"
>;
type OxylabsScheduleRunsInsert = InsertOf<
  OxylabsScheduleRunsRow,
  "id",
  "oxylabs_run_id" | "processed_at" | "articles_inserted" | "error" | "created_at"
>;

export type Database = {
  public: {
    Tables: {
      sources: {
        Row: SourcesRow;
        Insert: SourcesInsert;
        Update: Partial<SourcesInsert>;
        Relationships: [];
      };
      articles: {
        Row: ArticlesRow;
        Insert: ArticlesInsert;
        Update: Partial<ArticlesInsert>;
        Relationships: [
          {
            foreignKeyName: "articles_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: false;
            referencedRelation: "sources";
            referencedColumns: ["id"];
          },
        ];
      };
      article_analyses: {
        Row: ArticleAnalysesRow;
        Insert: ArticleAnalysesInsert;
        Update: Partial<ArticleAnalysesInsert>;
        Relationships: [
          {
            foreignKeyName: "article_analyses_article_id_fkey";
            columns: ["article_id"];
            isOneToOne: true;
            referencedRelation: "articles";
            referencedColumns: ["id"];
          },
        ];
      };
      logs: {
        Row: LogsRow;
        Insert: LogsInsert;
        Update: Partial<LogsInsert>;
        Relationships: [];
      };
      oxylabs_schedules: {
        Row: OxylabsSchedulesRow;
        Insert: OxylabsSchedulesInsert;
        Update: Partial<OxylabsSchedulesInsert>;
        Relationships: [
          {
            foreignKeyName: "oxylabs_schedules_source_id_fkey";
            columns: ["source_id"];
            isOneToOne: true;
            referencedRelation: "sources";
            referencedColumns: ["id"];
          },
        ];
      };
      oxylabs_schedule_runs: {
        Row: OxylabsScheduleRunsRow;
        Insert: OxylabsScheduleRunsInsert;
        Update: Partial<OxylabsScheduleRunsInsert>;
        Relationships: [
          {
            foreignKeyName: "oxylabs_schedule_runs_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "oxylabs_schedules";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type SourceRow = SourcesRow;
export type ArticleRow = ArticlesRow;
export type ArticleInsert = ArticlesInsert;
export type ArticleAnalysisRow = ArticleAnalysesRow;
export type LogRow = LogsRow;
export type OxylabsScheduleRow = OxylabsSchedulesRow;
export type OxylabsScheduleRunRow = OxylabsScheduleRunsRow;
