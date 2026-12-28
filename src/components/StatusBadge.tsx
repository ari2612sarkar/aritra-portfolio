import type { Project } from '@/data/projects';
import { cx } from '@/lib/utils';

/** Shape carries the status as well as colour: filled, half and hollow. */
const styles: Record<Project['status'], { badge: string; mark: string }> = {
  'Working system': {
    badge: 'border-accent/45 bg-accent-soft text-accent',
    mark: 'bg-accent border-accent',
  },
  'Research build': {
    badge: 'border-ember/45 text-ember',
    mark: 'border-ember bg-[linear-gradient(90deg,var(--ember)_50%,transparent_50%)]',
  },
  Prototype: { badge: 'border-dashed border-hairline-strong text-secondary', mark: 'border-secondary' },
  'Hackathon build': { badge: 'border-dashed border-hairline-strong text-secondary', mark: 'border-secondary' },
};

export function StatusBadge({ status }: { status: Project['status'] }) {
  const s = styles[status];
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-label whitespace-nowrap',
        s.badge,
      )}
    >
      <span className={cx('h-2 w-2 rounded-full border', s.mark)} aria-hidden />
      {status}
    </span>
  );
}
