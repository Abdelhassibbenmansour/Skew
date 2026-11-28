export type NavLinkItem = {
  label: string;
  href: string;
  /** Shows a small red dot next to the label. */
  hasIndicator?: boolean;
};

/** Main navbar links. Routes other than `/` are placeholders for future features. */
export const mainNavLinks: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "For You", href: "/for-you", hasIndicator: true },
  { label: "Local", href: "/local" },
  { label: "Blindspot", href: "/blindspot" },
];

/** Topic chips shown under the navbar. Display only — no topic filtering yet. */
export const topicChips: string[] = [
  "World Cup",
  "IPL",
  "Social Media",
  "Business & Markets",
  "Health & Medicine",
  "Soccer",
  "Artificial Intelligence",
  "Arsenal FC",
  "Extreme Weather and Disasters",
];
