import type { ReactNode } from 'react';
import { cx } from '@/lib/utils';

/** Small monospace chip for technologies and categories. */
export function Tag({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'accent' }) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-label whitespace-nowrap',
        tone === 'accent' ? 'border-accent/40 bg-accent-soft text-accent' : 'border-hairline text-secondary',
      )}
    >
      {children}
    </span>
  );
}
