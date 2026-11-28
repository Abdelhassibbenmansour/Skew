import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Bell,
  Bookmark,
  Calendar,
  ChartNoAxesCombined,
  CircleCheck,
  Clock,
  Ellipsis,
  ExternalLink,
  Info,
  Menu,
  Search,
  Share,
  SlidersHorizontal,
  Tag,
  User,
  type LucideIcon,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { BiasMeter } from "@/components/ui/bias-meter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardFooterItem,
  CardMedia,
  CardMeta,
  CardTitle,
} from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Design System · biasly News",
  robots: { index: false, follow: false },
};

/* ---------- Data ---------- */

type Swatch = { name: string; hex: string; className: string };

const colorGroups: { title: string; swatches: Swatch[] }[] = [
  {
    title: "Primary",
    swatches: [
      { name: "Text primary", hex: "#0D0D0F", className: "bg-ink" },
      { name: "Text secondary", hex: "#6B7280", className: "bg-ink-muted" },
      { name: "Surface", hex: "#F6F6F6", className: "bg-surface" },
    ],
  },
  {
    title: "Semantic",
    swatches: [
      { name: "Left bias", hex: "#B42318", className: "bg-bias-left" },
      { name: "Center", hex: "#E5E7EB", className: "bg-bias-center" },
      { name: "Right bias", hex: "#1D4ED8", className: "bg-bias-right" },
    ],
  },
  {
    title: "Neutrals",
    swatches: [
      { name: "BG primary", hex: "#FFFFFF", className: "bg-background" },
      { name: "BG secondary", hex: "#F0F0F0", className: "bg-background-secondary" },
      { name: "Border", hex: "#E5E7EB", className: "bg-border" },
      { name: "Divider", hex: "#E5E7EB", className: "bg-divider" },
    ],
  },
];

type TypeRow = {
  label: string;
  usage: string;
  size: string;
  weight: string;
  lineHeight: string;
  className: string;
};

const typeScale: TypeRow[] = [
  { label: "H1", usage: "Page / Screen Title", size: "32px", weight: "Bold", lineHeight: "1.2", className: "text-h1" },
  { label: "H2", usage: "Section Title", size: "24px", weight: "SemiBold", lineHeight: "1.3", className: "text-h2" },
  { label: "H3", usage: "Card / Module Title", size: "20px", weight: "SemiBold", lineHeight: "1.3", className: "text-h3" },
  { label: "H4", usage: "Subheading", size: "16px", weight: "Medium", lineHeight: "1.4", className: "text-h4" },
  { label: "Body Large", usage: "Important content", size: "16px", weight: "Regular", lineHeight: "1.6", className: "text-body-sm font-semibold" },
  { label: "Body Medium", usage: "Body text", size: "14px", weight: "Regular", lineHeight: "1.6", className: "text-body-sm font-semibold" },
  { label: "Body Small", usage: "Supporting text", size: "13px", weight: "Regular", lineHeight: "1.6", className: "text-body-sm font-semibold" },
  { label: "Caption", usage: "Labels, meta text", size: "11px", weight: "Regular", lineHeight: "1.4", className: "text-body-sm font-semibold" },
];

const icons: { name: string; Icon: LucideIcon }[] = [
  { name: "Menu", Icon: Menu },
  { name: "Search", Icon: Search },
  { name: "Bookmark", Icon: Bookmark },
  { name: "Clock", Icon: Clock },
  { name: "Info", Icon: Info },
  { name: "Share", Icon: Share },
  { name: "External link", Icon: ExternalLink },
  { name: "Calendar", Icon: Calendar },
  { name: "Chart", Icon: ChartNoAxesCombined },
  { name: "Tag", Icon: Tag },
  { name: "User", Icon: User },
  { name: "Bell", Icon: Bell },
  { name: "Filters", Icon: SlidersHorizontal },
  { name: "Check", Icon: CircleCheck },
  { name: "More", Icon: Ellipsis },
];

const spacingScale = [
  { px: 4, className: "size-1" },
  { px: 8, className: "size-2" },
  { px: 16, className: "size-4" },
  { px: 24, className: "size-6" },
  { px: 32, className: "size-8" },
  { px: 40, className: "size-10" },
  { px: 64, className: "size-16" },
];

const shadows = [
  { name: "Small", value: "0px 1px 2px rgba(0,0,0,0.05)", className: "shadow-sm" },
  { name: "Medium", value: "0px 4px 12px rgba(0,0,0,0.08)", className: "shadow-md" },
  { name: "Large", value: "0px 12px 24px rgba(0,0,0,0.12)", className: "shadow-lg" },
];

const radii = [
  { name: "Small", value: "4px", className: "rounded-sm" },
  { name: "Medium", value: "8px", className: "rounded-md" },
  { name: "Large", value: "12px", className: "rounded-lg" },
  { name: "Full", value: "9999px", className: "rounded-full" },
];

const chips = ["World Cup", "IPL", "Business & Markets", "More"];

/* ---------- Layout helpers ---------- */

function Panel({
  title,
  aside,
  className,
  children,
}: {
  title: string;
  aside?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-border bg-surface p-6", className)}>
      <h2 className="border-b border-divider pb-3 text-body font-semibold uppercase tracking-normal">
        {title}
        {aside ? <span className="ml-2 text-caption font-medium text-ink-muted">{aside}</span> : null}
      </h2>
      <div className="pt-5">{children}</div>
    </section>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-caption font-semibold uppercase text-ink">{children}</p>;
}

/* ---------- Sections ---------- */

function BrandPanel() {
  return (
    <Panel title="Brand">
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <Logo size="lg" />
        <p className="max-w-[220px] text-body-lg text-ink">
          Balanced news coverage, powered by AI.
        </p>
      </div>
    </Panel>
  );
}

function ColorsPanel() {
  return (
    <Panel title="Colors">
      <div className="flex flex-col gap-6">
        {colorGroups.map((group) => (
          <div key={group.title}>
            <Eyebrow>{group.title}</Eyebrow>
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
              {group.swatches.map((swatch) => (
                <div key={swatch.name}>
                  <div
                    className={cn("h-12 w-16 rounded-md border border-border", swatch.className)}
                  />
                  <p className="mt-2 text-caption font-medium uppercase text-ink">{swatch.name}</p>
                  <p className="text-caption text-ink-muted">{swatch.hex}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function TypographyPanel() {
  return (
    <Panel title="Typography" className="xl:col-span-2">
      <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
        <div>
          <Eyebrow>Font family</Eyebrow>
          <p className="text-[2rem] leading-tight font-semibold">Poppins</p>
          <p className="mt-3 text-body-sm text-ink-muted">
            Poppins is a modern geometric sans-serif typeface that ensures clarity and excellent
            readability.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left">
            <thead>
              <tr className="text-caption font-semibold uppercase">
                <th className="pb-3 font-semibold" colSpan={2}>Style</th>
                <th className="pb-3 font-semibold">Size</th>
                <th className="pb-3 font-semibold">Weight</th>
                <th className="pb-3 font-semibold">Line height</th>
              </tr>
            </thead>
            <tbody>
              {typeScale.map((row) => (
                <tr key={row.label}>
                  <td className={cn("py-2 pr-4 whitespace-nowrap", row.className)}>{row.label}</td>
                  <td className="py-2 pr-4 text-caption text-ink-muted">{row.usage}</td>
                  <td className="py-2 pr-4 text-caption font-medium">{row.size}</td>
                  <td className="py-2 pr-4 text-caption">{row.weight}</td>
                  <td className="py-2 text-caption">{row.lineHeight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Panel>
  );
}

function UiElementsPanel() {
  const columns = ["Default", "Hover", "Outline", "Disabled"];

  return (
    <Panel title="UI Elements">
      <Eyebrow>Buttons</Eyebrow>
      <div className="overflow-x-auto">
        <div className="grid min-w-[440px] grid-cols-[72px_repeat(4,1fr)] items-center gap-x-3 gap-y-3">
          <span />
          {columns.map((column) => (
            <span key={column} className="text-center text-caption text-ink-muted">
              {column}
            </span>
          ))}

          <span className="text-caption font-medium">Primary</span>
          <Button size="sm">Button</Button>
          <Button size="sm" className="bg-ink-hover">Button</Button>
          <Button size="sm" variant="outline">Button</Button>
          <Button size="sm" disabled>Button</Button>

          <span className="text-caption font-medium">Secondary</span>
          <Button size="sm" variant="secondary">Button</Button>
          <Button size="sm" variant="secondary" className="bg-surface">Button</Button>
          <Button size="sm" variant="outline">Button</Button>
          <Button size="sm" variant="secondary" disabled>Button</Button>

          <span className="text-caption font-medium">Text</span>
          <Button size="sm" variant="text">Button</Button>
          <Button size="sm" variant="text" className="text-bias-right">Button</Button>
          <span className="text-center text-ink-muted">—</span>
          <span className="text-center text-ink-muted">—</span>
        </div>
      </div>

      <div className="mt-6">
        <Eyebrow>Chip / Category</Eyebrow>
        <div className="flex flex-wrap gap-3">
          {chips.map((chip) => (
            <Chip key={chip} showPlus>
              {chip}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <Eyebrow>Bias meter</Eyebrow>
        <BiasMeter left={25} center={50} right={25} showScale />
      </div>
    </Panel>
  );
}

function IconsPanel() {
  return (
    <Panel title="Icons">
      <ul className="grid grid-cols-5 gap-y-8">
        {icons.map(({ name, Icon }) => (
          <li key={name} className="flex justify-center">
            <Icon aria-label={name} className="size-6 text-ink" strokeWidth={2} />
          </li>
        ))}
      </ul>
      <p className="mt-8 text-body text-ink-muted">
        Line style <span aria-hidden>•</span> 2px stroke <span aria-hidden>•</span> Rounded caps
      </p>
    </Panel>
  );
}

function CardExamplePanel() {
  return (
    <Panel title="Card Example" className="xl:col-span-2">
      <Card>
        <CardMedia
          overlay={<Info aria-label="About this analysis" className="size-5" strokeWidth={2} />}
        >
          {/* Neutral placeholder — no real-person imagery in the design system. */}
          <div className="size-full bg-linear-to-br from-ink-muted via-ink-hover to-ink" />
        </CardMedia>
        <CardContent>
          <CardMeta items={["Politics", "United States"]} />
          <CardTitle>Sample Headline About a Policy Proposal and Its Revised Terms</CardTitle>
          <CardDescription>
            The proposal includes stricter limits and enhanced verification measures, according
            to officials familiar with the talks.
          </CardDescription>
          <BiasMeter left={25} center={50} right={25} size="sm" className="mt-1" />
          <CardFooter>
            <CardFooterItem>
              <Clock aria-hidden strokeWidth={2} />
              2h ago
            </CardFooterItem>
            <CardFooterItem>
              <Bookmark aria-hidden strokeWidth={2} />
              12 min read
            </CardFooterItem>
          </CardFooter>
        </CardContent>
      </Card>
    </Panel>
  );
}

function SpacingPanel() {
  return (
    <Panel title="Spacing System" aside="(4px base unit)">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        {spacingScale.map((step) => (
          <div key={step.px} className="flex flex-col items-center gap-2">
            <div className={cn("bg-bias-right/20", step.className)} />
            <span className="text-caption">{step.px}px</span>
          </div>
        ))}
      </div>
      <p className="mt-6 text-body text-ink-muted">Consistent spacing scale based on 4px base unit</p>
    </Panel>
  );
}

function GridPanel() {
  return (
    <Panel title="Grid System">
      <div className="flex gap-4">
        <div className="grid h-36 flex-1 grid-cols-12 gap-1.5 bg-bias-right/5 p-1.5">
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="bg-bias-right/15" />
          ))}
        </div>
        <dl className="flex flex-col justify-between text-caption">
          {[
            ["Container", "1280px"],
            ["Columns", "12"],
            ["Gutter", "24px"],
            ["Margin", "24px"],
          ].map(([term, value]) => (
            <div key={term}>
              <dt className="font-medium">{term}</dt>
              <dd className="text-ink-muted">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}

function ShadowsPanel() {
  return (
    <Panel title="Shadows">
      <ul className="flex flex-col gap-5">
        {shadows.map((shadow) => (
          <li key={shadow.name} className="flex items-center gap-4">
            <div className={cn("size-10 shrink-0 rounded-md bg-white", shadow.className)} />
            <div>
              <p className="text-caption font-semibold uppercase">{shadow.name}</p>
              <p className="text-caption text-ink-muted">{shadow.value}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function RadiusPanel() {
  return (
    <Panel title="Border Radius">
      <ul className="flex flex-col gap-4">
        {radii.map((radius) => (
          <li key={radius.name} className="grid grid-cols-[40px_80px_1fr] items-center gap-4">
            <div className={cn("size-8 border border-border bg-white", radius.className)} />
            <span className="text-caption font-semibold uppercase">{radius.name}</span>
            <span className="text-caption text-ink-muted">{radius.value}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ---------- Page ---------- */

export default function DesignSystemPage() {
  return (
    <main className="flex-1 py-10">
      <Container>
        <header className="mb-8">
          <h1>Design System</h1>
          <p className="mt-2 text-body-lg text-ink-muted">
            Tokens and components for biasly News — v1.0
          </p>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <BrandPanel />
          <TypographyPanel />
          <ColorsPanel />
          <UiElementsPanel />
          <IconsPanel />
          <CardExamplePanel />
          <SpacingPanel />
          <GridPanel />
          <ShadowsPanel />
          <RadiusPanel />
        </div>
      </Container>
    </main>
  );
}
