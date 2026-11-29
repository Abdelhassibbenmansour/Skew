import "server-only";

export type SupabaseServerEnv = {
  url: string;
  serviceRoleKey: string;
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`[supabase] Missing required environment variable ${name}.`);
  }
  return value;
}

/** Server-only Supabase config. Never log the returned values. */
export function getSupabaseServerEnv(): SupabaseServerEnv {
  return {
    url: requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    serviceRoleKey: requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
  };
}
