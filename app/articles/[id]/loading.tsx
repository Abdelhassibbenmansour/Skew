import { Container } from "@/components/ui/container";

export default function ArticleLoading() {
  return (
    <main className="flex-1" aria-busy="true" aria-label="Loading article">
      <Container className="py-8 md:py-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 animate-pulse">
            <div className="h-3 w-40 rounded-md bg-background-secondary" />
            <div className="mt-4 h-8 w-11/12 rounded-md bg-background-secondary" />
            <div className="mt-2 h-8 w-2/3 rounded-md bg-background-secondary" />
            <div className="mt-6 aspect-video rounded-md bg-background-secondary" />
            <div className="mt-8 space-y-3">
              <div className="h-4 rounded-md bg-background-secondary" />
              <div className="h-4 rounded-md bg-background-secondary" />
              <div className="h-4 w-5/6 rounded-md bg-background-secondary" />
            </div>
          </div>
          <div className="hidden animate-pulse flex-col gap-6 lg:flex">
            <div className="h-56 rounded-md bg-background-secondary" />
            <div className="h-48 rounded-md bg-background-secondary" />
          </div>
        </div>
      </Container>
    </main>
  );
}
