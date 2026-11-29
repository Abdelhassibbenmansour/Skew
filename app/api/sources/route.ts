import { listSources } from "@/lib/supabase/queries/sources";

/** GET /api/sources — source names for scrape selection (AGENTS.md §8). */
export async function GET() {
  try {
    const sources = await listSources();
    return Response.json({
      sources: sources.map(({ name, listing_url, is_active }) => ({ name, listing_url, is_active })),
    });
  } catch (err) {
    console.error("[sources] List failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Could not load sources" }, { status: 500 });
  }
}
