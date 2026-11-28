"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type NavLinkProps = {
  href: string;
  children: string;
  hasIndicator?: boolean;
};

/**
 * The pathname is runtime data on dynamic routes (e.g. `/sign-in/[[...sign-in]]`),
 * so the active state streams in behind Suspense; the fallback is the same link, inactive.
 */
export function NavLink(props: NavLinkProps) {
  return (
    <Suspense fallback={<NavLinkView {...props} isActive={false} />}>
      <ActiveNavLink {...props} />
    </Suspense>
  );
}

function ActiveNavLink(props: NavLinkProps) {
  const pathname = usePathname();
  return <NavLinkView {...props} isActive={pathname === props.href} />;
}

function NavLinkView({
  href,
  children,
  hasIndicator = false,
  isActive,
}: NavLinkProps & { isActive: boolean }) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className="relative flex h-full items-center text-body font-medium text-ink transition-colors duration-150 hover:text-ink-muted"
    >
      <span className="relative">
        {children}
        {hasIndicator ? (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-2 size-1.5 rounded-full bg-bias-left"
          />
        ) : null}
      </span>
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 -bottom-px h-0.5 bg-ink",
          isActive ? "opacity-100" : "opacity-0",
        )}
      />
    </Link>
  );
}
