import { newsGridClasses } from "@/components/articles/news-grid";

const SKELETON_COUNT = 6;

export function NewsGridSkeleton() {
  return (
    <ul aria-busy="true" aria-label="Loading articles" className={newsGridClasses}>
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <li
          key={index}
          className="flex animate-pulse flex-col overflow-hidden rounded-lg border border-border bg-white"
        >
          <div className="aspect-video w-full bg-background-secondary" />
          <div className="flex flex-col gap-3 p-4">
            <div className="h-4 w-1/3 rounded-sm bg-background-secondary" />
            <div className="h-5 w-full rounded-sm bg-background-secondary" />
            <div className="h-5 w-3/4 rounded-sm bg-background-secondary" />
            <div className="mt-2 h-5 w-full rounded-sm bg-background-secondary" />
            <div className="h-4 w-1/2 rounded-sm bg-background-secondary" />
          </div>
        </li>
      ))}
    </ul>
  );
}
