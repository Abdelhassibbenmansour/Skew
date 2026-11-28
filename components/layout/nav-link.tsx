"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type NavLinkProps = {
  href: string;
  children: string;
  hasIndicator?: boolean;
};

export function NavLink({ href, children, hasIndicator = false }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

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
