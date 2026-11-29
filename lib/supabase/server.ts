import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseServerEnv } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/types";

export type ServiceRoleClient = SupabaseClient<Database>;

let client: ServiceRoleClient | null = null;

/**
 * Service-role Supabase client (bypasses RLS). Server-only: used for all app
 * reads and pipeline writes. Never import from client components.
 */
export function getServiceRoleClient(): ServiceRoleClient {
  if (!client) {
    const { url, serviceRoleKey } = getSupabaseServerEnv();
    client = createClient<Database>(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
