/** Renders `code` and *emphasis* marks in case-study prose. Nothing else is interpreted. */
export function RichText({ text }: { text: string }) {
  return text.split(/(`[^`]+`|\*[^*\s][^*]*\*)/).map((part, i) => {
    if (part.length > 2 && part.startsWith('`')) {
      return (
        <code key={i} className="code-inline">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.length > 2 && part.startsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}
