import { cx } from '@/lib/utils';

/** Small monospace chip used for technologies and categories. */
export function Tag({
  children,
  tone = 'default',
  className,
}: {
  children: React.ReactNode;
  tone?: 'default' | 'accent';
  className?: string;
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[11px] leading-none tracking-wide whitespace-nowrap',
        tone === 'accent'
          ? 'border-[color:var(--accent)]/35 bg-[color:var(--accent-soft)] text-accent'
          : 'border-hairline text-tertiary',
        className,
      )}
    >
      {children}
    </span>
  );
}
