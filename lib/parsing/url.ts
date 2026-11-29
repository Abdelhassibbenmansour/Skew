const TRACKING_PARAM_PREFIXES = ["utm_", "at_"];
const TRACKING_PARAMS = new Set(["ocid", "cmp", "fbclid", "gclid", "mc_cid", "mc_eid"]);

/**
 * Resolve `href` against `base` and normalize it for dedupe: http(s) only, no
 * hash, no tracking params, lowercase host, no trailing slash. Null when the
 * href is not a usable web URL.
 */
export function normalizeUrl(href: string, base?: string): string | null {
  const trimmed = href.trim();
  if (!trimmed || /^(mailto|tel|javascript|data):/i.test(trimmed)) return null;

  let url: URL;
  try {
    url = new URL(trimmed, base);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  url.hash = "";
  url.hostname = url.hostname.toLowerCase();
  for (const key of [...url.searchParams.keys()]) {
    const lower = key.toLowerCase();
    if (TRACKING_PARAMS.has(lower) || TRACKING_PARAM_PREFIXES.some((p) => lower.startsWith(p))) {
      url.searchParams.delete(key);
    }
  }
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/, "");
  }
  return url.toString();
}

export function stripWww(host: string): string {
  return host.toLowerCase().replace(/^www\./, "");
}

export function isSameSite(url: URL, allowedHosts: string[]): boolean {
  const host = url.hostname.toLowerCase();
  return allowedHosts.some((allowed) => allowed.toLowerCase() === host);
}

/** True when `url` is the source homepage itself or a site root. */
export function isHomepageUrl(url: URL, listingUrl: URL): boolean {
  if (url.pathname === "/" || url.pathname === "") return true;
  return (
    stripWww(url.hostname) === stripWww(listingUrl.hostname) &&
    url.pathname.replace(/\/+$/, "") === listingUrl.pathname.replace(/\/+$/, "")
  );
}
