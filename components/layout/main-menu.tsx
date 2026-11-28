"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import { Container } from "@/components/ui/container";
import type { NavLinkItem } from "@/lib/navigation";

type MainMenuProps = {
  links: NavLinkItem[];
};

/** Hamburger button + dropdown panel listing the main nav links. */
export function MainMenu({ links }: MainMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const Icon = isOpen ? X : Menu;

  return (
    <div ref={rootRef}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex size-10 items-center justify-center rounded-md text-ink transition-colors duration-150 hover:bg-surface focus-visible:ring-2 focus-visible:ring-bias-right/40 focus-visible:outline-none"
      >
        <Icon aria-hidden className="size-6" strokeWidth={2} />
      </button>

      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-40 border-b border-border bg-white shadow-md"
      >
        <Container>
          <nav aria-label="Menu">
            <ul className="divide-y divide-divider">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 py-3 text-body font-medium text-ink hover:text-ink-muted"
                  >
                    {link.label}
                    {link.hasIndicator ? (
                      <span aria-hidden className="size-1.5 rounded-full bg-bias-left" />
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
    </div>
  );
}
