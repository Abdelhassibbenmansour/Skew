/**
 * Non-article reject list, encoded as URL path and title patterns.
 *
 * The canonical list lives in AGENTS.md §9 ("Non-article reject list"); this
 * file mirrors it. Update both together.
 */

/** Matches any of `segments` as a whole path segment. */
function segment(...segments: string[]): RegExp {
  return new RegExp(`(?:^|/)(?:${segments.join("|")})(?:/|$)`, "i");
}

const NON_ARTICLE_PATH_PATTERNS: RegExp[] = [
  // category and section pages, topic and tag pages, author pages, search
  segment("category", "categories", "section", "sections", "topic", "topics", "tag", "tags"),
  segment("author", "authors", "people", "profile", "profiles", "contributor", "contributors"),
  segment("search", "archive", "archives", "sitemap"),
  // navigation, corporate and support pages
  segment("about", "about-us", "contact", "contact-us", "careers", "jobs", "help", "faq", "support"),
  segment("terms", "privacy", "cookies", "accessibility", "advertise", "corrections", "usingthebbc"),
  // show, program and podcast pages
  segment("show", "shows", "program", "programs", "programme", "programmes", "schedule", "schedules"),
  segment("podcast", "podcasts", "audio", "sounds", "iplayer", "radio", "tv", "listen"),
  // live pages
  segment("live", "live-news", "liveblog", "live-updates"),
  // game pages
  segment("game", "games", "puzzles", "crossword", "crosswords", "quiz", "quizzes"),
  // product, review and shopping pages
  segment("shop", "shopping", "store", "product", "products", "review", "reviews", "deals"),
  segment("coupons", "thefilter", "thefilter-us", "the-filter", "buying-guide", "buying-guides"),
  // newsletter and subscription pages
  segment("newsletter", "newsletters", "subscribe", "subscription", "subscriptions", "signup"),
  segment("sign-up", "account", "login", "log-in", "register", "membership"),
  // video-only pages
  segment("video", "videos", "av", "reel", "watch", "gallery", "galleries", "in-pictures", "in_pictures"),
  // non-HTML files
  /\.(pdf|jpe?g|png|gif|svg|webp|mp3|mp4|xml|rss|json|zip)$/i,
];

/** True when the URL path is on the non-article reject list. */
export function isOnRejectList(url: URL): boolean {
  return NON_ARTICLE_PATH_PATTERNS.some((pattern) => pattern.test(url.pathname));
}

const GENERIC_TITLES = new Set([
  "home",
  "homepage",
  "news",
  "latest news",
  "breaking news",
  "top stories",
  "live",
  "live updates",
  "video",
  "videos",
  "podcast",
  "podcasts",
  "search",
  "newsletters",
  "subscribe",
  "sign in",
  "page not found",
  "404",
  "access denied",
  "just a moment...",
]);

/** True for page-name titles that are not article-specific. */
export function isGenericTitle(title: string, sourceName: string): boolean {
  const normalized = title.trim().toLowerCase();
  const source = sourceName.trim().toLowerCase();
  if (GENERIC_TITLES.has(normalized)) return true;
  if (normalized === source) return true;
  // e.g. "World | BBC News", "Politics - BBC News": a section name plus the source.
  const withoutSource = normalized
    .replace(source, "")
    .replace(/[\s|–—:-]+/g, " ")
    .trim();
  return withoutSource.length > 0 && withoutSource.split(" ").length <= 2 && normalized.includes(source);
}
