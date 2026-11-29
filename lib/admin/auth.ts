import "server-only";

import { timingSafeEqual } from "node:crypto";

/** Header carrying the shared admin secret (AGENTS.md §15). */
export const ADMIN_SECRET_HEADER = "x-biasly-admin-secret";

/**
 * True when the request carries the correct `x-biasly-admin-secret` header.
 * Denies everything when `BIASLY_ADMIN_SECRET` is not configured. Never reads
 * the secret from the URL.
 */
export function isAdminRequest(request: Request): boolean {
  const expected = process.env.BIASLY_ADMIN_SECRET;
  const provided = request.headers.get(ADMIN_SECRET_HEADER);
  if (!expected || !provided) return false;

  const expectedBuf = Buffer.from(expected);
  const providedBuf = Buffer.from(provided);
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}
