import { z } from "zod";

import { isAdminRequest } from "@/lib/admin/auth";
import { DEFAULT_ARTICLES_PER_SOURCE, MAX_ARTICLES_PER_SOURCE } from "@/lib/limits";
import { fetchHomepageLive, runScrapePipeline } from "@/lib/pipeline/scrape";
import { getActiveSources } from "@/lib/supabase/queries/sources";

export const maxDuration = 300;

const scrapeRequestSchema = z.object({
  sources: z.array(z.string().trim().min(1)).min(1).optional(),
  sourceCount: z.number().int().min(1).optional(),
  perSourceLimit: z
    .number()
    .int()
    .min(1)
    .max(MAX_ARTICLES_PER_SOURCE)
    .default(DEFAULT_ARTICLES_PER_SOURCE),
});

async function readJsonBody(request: Request): Promise<unknown> {
  const text = await request.text();
  return text.trim() ? JSON.parse(text) : {};
}

/** POST /api/scrape — manual scrape-to-insert run (AGENTS.md §16). */
export async function POST(request: Request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: z.infer<typeof scrapeRequestSchema>;
  try {
    const parsed = scrapeRequestSchema.safeParse(await readJsonBody(request));
    if (!parsed.success) {
      return Response.json(
        { error: "Invalid request body", issues: z.flattenError(parsed.error).fieldErrors },
        { status: 400 },
      );
    }
    body = parsed.data;
  } catch {
    return Response.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  try {
    const sources = await getActiveSources({ names: body.sources, limit: body.sourceCount });
    if (sources.length === 0) {
      const available = (await getActiveSources()).map((s) => s.name);
      return Response.json(
        { error: "No matching active sources", availableSources: available },
        { status: 400 },
      );
    }

    const summary = await runScrapePipeline({
      sources,
      perSourceLimit: body.perSourceLimit,
      getHomepageHtml: fetchHomepageLive,
      trigger: "manual",
    });
    return Response.json(summary);
  } catch (err) {
    console.error("[scrape] Unexpected failure:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Scrape failed" }, { status: 500 });
  }
}
