import "server-only";

import { getServiceRoleClient } from "@/lib/supabase/server";
import type { SourceRow } from "@/lib/supabase/types";

export type ActiveSource = Pick<
  SourceRow,
  "id" | "name" | "listing_url" | "parser_strategy" | "logo_url"
>;

export type GetActiveSourcesOptions = {
  /** Restrict to these source names (exact match). */
  names?: string[];
  /** Max sources to return. */
  limit?: number;
};

/** Active sources for scraping and scheduling (AGENTS.md §8), ordered by name. */
export async function getActiveSources(
  options: GetActiveSourcesOptions = {},
): Promise<ActiveSource[]> {
  let query = getServiceRoleClient()
    .from("sources")
    .select("id, name, listing_url, parser_strategy, logo_url")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (options.names && options.names.length > 0) query = query.in("name", options.names);
  if (options.limit !== undefined) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw new Error(`[supabase] getActiveSources: ${error.message}`);
  return data;
}

/** All sources, active and inactive, ordered by name. */
export async function listSources(): Promise<SourceRow[]> {
  const { data, error } = await getServiceRoleClient()
    .from("sources")
    .select(
      "id, name, listing_url, parser_strategy, is_active, logo_url, created_at, updated_at",
    )
    .order("name", { ascending: true });

  if (error) throw new Error(`[supabase] listSources: ${error.message}`);
  return data;
}
