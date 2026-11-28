import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function ArticleNotFound() {
  return (
    <main className="flex-1">
      <Container className="flex flex-col items-center py-24 text-center">
        <h1 className="text-h2">Article not found</h1>
        <p className="mt-2 text-body text-ink-muted">
          This article doesn&apos;t exist or hasn&apos;t been analyzed yet.
        </p>
        <Link href="/" className={buttonVariants({ variant: "primary", className: "mt-6" })}>
          Back to Top News
        </Link>
      </Container>
    </main>
  );
}
