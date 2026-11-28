import { useId, type ReactNode } from "react";
import { Info } from "lucide-react";

type SidebarCardProps = {
  title: string;
  info: string;
  children: ReactNode;
};

export function SidebarCard({ title, info, children }: SidebarCardProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="rounded-lg border border-border bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-h3">
          {title}
        </h2>
        <span title={info} className="text-ink">
          <Info aria-label={info} className="size-5" strokeWidth={2} />
        </span>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
