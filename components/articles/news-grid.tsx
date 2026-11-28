import { NewsCard } from "@/components/articles/news-card";
import { getHomeArticles } from "@/lib/articles/home";

/** Cards in the first row(s) load eagerly. */
const PRIORITY_CARD_COUNT = 3;

export const newsGridClasses = "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";

export async function NewsGrid() {
  const articles = await getHomeArticles();

  if (articles.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-white p-10 text-center">
        <h2 className="text-h4">No analyzed articles yet</h2>
        <p className="mt-2 text-body text-ink-muted">
          Articles appear here once they&apos;ve been scraped and analyzed.
        </p>
      </div>
    );
  }

  return (
    <ul className={newsGridClasses}>
      {articles.map((article, index) => (
        <li key={article.id}>
          <NewsCard article={article} priority={index < PRIORITY_CARD_COUNT} />
        </li>
      ))}
    </ul>
  );
}
