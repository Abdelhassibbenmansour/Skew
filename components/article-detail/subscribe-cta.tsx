import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SubscribeCta() {
  return (
    <section className="mt-12 flex flex-col gap-4 rounded-lg border border-border bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-8">
      <div>
        <h2 className="text-h3">Stay Informed. Stay Balanced.</h2>
        <p className="mt-1 text-body text-ink-muted">
          Get the top stories and bias analysis delivered to your inbox.
        </p>
      </div>
      {/* Placeholder route until subscriptions exist; no email is collected here. */}
      <Link href="/subscribe" className={cn(buttonVariants({ variant: "primary" }), "self-start px-8 md:self-auto")}>
        Subscribe
      </Link>
    </section>
  );
}
