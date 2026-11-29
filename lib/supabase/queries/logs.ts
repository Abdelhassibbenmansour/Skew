import "server-only";

import { LOGS_LIST_LIMIT } from "@/lib/limits";
import { getServiceRoleClient } from "@/lib/supabase/server";
import type { Json, LogLevel, LogRow, LogScope } from "@/lib/supabase/types";

export type LogEntry = {
  level: LogLevel;
  scope: LogScope;
  message: string;
  context?: { [key: string]: Json | undefined };
};

/** Persist one log row. Never throws, so logging cannot break a pipeline run. */
export async function writeLog(entry: LogEntry): Promise<void> {
  try {
    const { error } = await getServiceRoleClient()
      .from("logs")
      .insert({
        level: entry.level,
        scope: entry.scope,
        message: entry.message,
        context: entry.context ?? {},
      });
    if (error) console.error(`[supabase] writeLog failed: ${error.message}`, entry);
  } catch (err) {
    console.error("[supabase] writeLog failed:", err instanceof Error ? err.message : err, entry);
  }
}

export type ListLogsOptions = {
  limit?: number;
  scope?: LogScope;
};

/** Newest logs first; limit is capped at LOGS_LIST_LIMIT. */
export async function listLogs(options: ListLogsOptions = {}): Promise<LogRow[]> {
  const limit = Math.min(Math.max(options.limit ?? LOGS_LIST_LIMIT, 1), LOGS_LIST_LIMIT);

  let query = getServiceRoleClient()
    .from("logs")
    .select("id, level, scope, message, context, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (options.scope) query = query.eq("scope", options.scope);

  const { data, error } = await query;
  if (error) throw new Error(`[supabase] listLogs: ${error.message}`);
  return data;
}
