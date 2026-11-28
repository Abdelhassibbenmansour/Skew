import { SidebarCard } from "@/components/article-detail/sidebar-card";
import { Chip } from "@/components/ui/chip";
import type { ArticleDetail } from "@/lib/articles/types";

type FramingNotesCardProps = {
  analysis: ArticleDetail["analysis"];
};

export function FramingNotesCard({ analysis }: FramingNotesCardProps) {
  return (
    <SidebarCard
      title="Framing Notes"
      info="How the story is framed, and wording the AI flagged as emotionally or politically loaded."
    >
      <p className="text-body text-ink">{analysis.framingNotes}</p>

      <p className="mt-5 text-body-sm font-semibold">Loaded terms</p>
      {analysis.loadedTerms.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {analysis.loadedTerms.map((term) => (
            <li key={term}>
              <Chip size="sm">{term}</Chip>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-body-sm text-ink-muted">No loaded terms detected.</p>
      )}
    </SidebarCard>
  );
}
