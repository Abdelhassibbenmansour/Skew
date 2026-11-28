import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { topicChips } from "@/lib/navigation";

/** Horizontally scrollable topic chips under the navbar (display only). */
export function TopicBar() {
  return (
    <div className="border-b border-border bg-white">
      <Container className="relative">
        <ul
          aria-label="Topics"
          className="flex gap-2 overflow-x-auto py-3 scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {topicChips.map((topic) => (
            <li key={topic}>
              <Chip size="sm" showPlus>
                {topic}
              </Chip>
            </li>
          ))}
        </ul>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-6 w-10 bg-linear-to-l from-white to-transparent"
        />
      </Container>
    </div>
  );
}
