import { Suspense } from "react";

import { NewsGrid } from "@/components/articles/news-grid";
import { NewsGridSkeleton } from "@/components/articles/news-grid-skeleton";
import { Container } from "@/components/ui/container";

export default function HomePage() {
  return (
    <main className="flex-1 bg-surface">
      <Container className="py-10 md:py-12">
        <h1 className="mb-6">Top News</h1>
        <Suspense fallback={<NewsGridSkeleton />}>
          <NewsGrid />
        </Suspense>
      </Container>
    </main>
  );
}
