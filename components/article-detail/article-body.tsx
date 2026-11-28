type ArticleBodyProps = {
  rawText: string;
};

/** Renders stored plain text as paragraphs (text nodes only, never HTML). */
export function ArticleBody({ rawText }: ArticleBodyProps) {
  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className="mt-8 flex max-w-[70ch] flex-col gap-5 text-body-lg text-ink">
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
