import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { MainMenu } from "@/components/layout/main-menu";
import { NavLink } from "@/components/layout/nav-link";
import { TopicBar } from "@/components/layout/topic-bar";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { mainNavLinks } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="relative z-30">
      <div className="relative border-b border-border bg-white">
        <Container className="flex h-16 items-center justify-between gap-4 md:h-20">
          <div className="flex h-full items-center gap-3 md:gap-6">
            <MainMenu links={mainNavLinks} />

            <Link href="/" aria-label="biasly News home" className="flex items-center">
              <Logo size="sm" className="md:hidden" />
              <Logo size="md" className="hidden md:inline-flex" />
            </Link>

            <nav aria-label="Main" className="ml-4 hidden h-full items-center gap-8 md:flex">
              {mainNavLinks.map((link) => (
                <NavLink key={link.href} href={link.href} hasIndicator={link.hasIndicator}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Placeholder route until subscriptions exist. */}
            <Link
              href="/subscribe"
              className={cn(buttonVariants({ variant: "primary" }), "hidden px-6 sm:inline-flex md:px-8")}
            >
              Subscribe
            </Link>
            {/* Placeholder until Clerk authentication is added. */}
            <Link
              href="/sign-in"
              className={cn(buttonVariants({ variant: "outline" }), "px-6 md:px-8")}
            >
              Login
            </Link>
          </div>
        </Container>
      </div>

      <TopicBar />
    </header>
  );
}
