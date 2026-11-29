import "server-only";

import { z } from "zod";

import { OXYLABS_RETRY_DELAY_MS, OXYLABS_TIMEOUT_MS } from "@/lib/limits";
import { getOxylabsAuthHeader } from "@/lib/oxylabs/env";

const REALTIME_ENDPOINT = "https://realtime.oxylabs.io/v1/queries";

const realtimeResponseSchema = z.object({
  results: z
    .array(
      z.object({
        content: z.string(),
        status_code: z.number(),
        url: z.string().optional(),
      }),
    )
    .min(1),
});

export type PageFetchResult = {
  html: string;
  statusCode: number;
  finalUrl: string;
};

export class OxylabsError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "OxylabsError";
  }
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

async function requestOnce(url: string, render: boolean): Promise<PageFetchResult> {
  let response: Response;
  try {
    response = await fetch(REALTIME_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: getOxylabsAuthHeader() },
      body: JSON.stringify({ source: "universal", url, ...(render ? { render: "html" } : {}) }),
      signal: AbortSignal.timeout(OXYLABS_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    const reason = err instanceof Error ? err.name : "network error";
    throw new OxylabsError(`Oxylabs request failed (${reason})`, null, true);
  }

  if (!response.ok) {
    throw new OxylabsError(
      `Oxylabs responded ${response.status}`,
      response.status,
      isRetryableStatus(response.status),
    );
  }

  const parsed = realtimeResponseSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    throw new OxylabsError("Oxylabs response had an unexpected shape", response.status, false);
  }

  const [result] = parsed.data.results;
  if (result.status_code >= 400) {
    throw new OxylabsError(
      `Target page responded ${result.status_code}`,
      result.status_code,
      isRetryableStatus(result.status_code),
    );
  }

  return { html: result.content, statusCode: result.status_code, finalUrl: result.url ?? url };
}

/**
 * Fetch a page's HTML through the Oxylabs Web Scraper API (Realtime,
 * `universal` source). Retries once on 429 / 5xx / network errors.
 */
export async function fetchPageHtml(
  url: string,
  options: { render?: boolean } = {},
): Promise<PageFetchResult> {
  const render = options.render ?? false;
  try {
    return await requestOnce(url, render);
  } catch (err) {
    if (!(err instanceof OxylabsError) || !err.retryable) throw err;
    await new Promise((resolve) => setTimeout(resolve, OXYLABS_RETRY_DELAY_MS));
    return requestOnce(url, render);
  }
}
