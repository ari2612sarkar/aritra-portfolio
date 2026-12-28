import { useMemo } from 'react';
import { ArrowOut } from '@/components/ArrowOut';
import { CopyButton } from '@/components/CopyButton';
import type { CodeSnippet } from '@/data/projects';
import { highlight } from '@/lib/highlight';

/** A verbatim excerpt from the public repository, with its source linked. */
export function CodeExcerpt({ snippet, repo }: { snippet: CodeSnippet; repo: string }) {
  const tokens = useMemo(() => highlight(snippet.code, snippet.lang), [snippet]);

  return (
    <figure>
      <figcaption className="mb-5 max-w-measure text-prose text-secondary">{snippet.note}</figcaption>
      <div className="overflow-hidden rounded-2xl border border-hairline bg-raised">
        <div className="flex items-center justify-between gap-4 border-b border-hairline py-2 pr-3 pl-5">
          <a
            href={`${repo}/blob/main/${snippet.path}`}
            target="_blank"
            rel="noreferrer noopener"
            className="flex min-h-9 min-w-0 items-center gap-2 font-mono text-meta text-secondary transition-colors hover:text-accent"
          >
            <span className="truncate">{snippet.path}</span>
            <ArrowOut size={13} />
          </a>
          <CopyButton text={snippet.code} label={`Copy the excerpt from ${snippet.path}`} />
        </div>
        <pre className="code p-5 sm:p-6" tabIndex={0} role="region" aria-label={`Code from ${snippet.path}`}>
          <code>
            {tokens.map((t, i) => (t.kind ? <span key={i} className={t.kind}>{t.text}</span> : t.text))}
          </code>
        </pre>
      </div>
    </figure>
  );
}
