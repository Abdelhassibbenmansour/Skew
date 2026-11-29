import "server-only";

/** Basic-auth header value for the Oxylabs Web Scraper API. Never log it. */
export function getOxylabsAuthHeader(): string {
  const username = process.env.OXY_WSA_USERNAME;
  const password = process.env.OXY_WSA_PASSWORD;
  if (!username || !password) {
    throw new Error("[oxylabs] Missing OXY_WSA_USERNAME or OXY_WSA_PASSWORD.");
  }
  return `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
}
