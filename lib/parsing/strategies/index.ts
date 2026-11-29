import { bbcStrategy } from "@/lib/parsing/strategies/bbc";
import { genericStrategy } from "@/lib/parsing/strategies/generic";
import type { ParserStrategy } from "@/lib/parsing/types";

const STRATEGIES: Record<string, ParserStrategy> = {
  bbc: bbcStrategy,
  generic: genericStrategy,
};

/** Strategy for `sources.parser_strategy`; unknown or null → generic. */
export function getParserStrategy(name: string | null): ParserStrategy {
  if (!name) return genericStrategy;
  const strategy = STRATEGIES[name.trim().toLowerCase()];
  if (!strategy) {
    console.warn(`[scrape] Unknown parser_strategy "${name}"; using generic.`);
    return genericStrategy;
  }
  return strategy;
}
