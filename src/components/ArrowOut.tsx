import { ArrowUpRight } from 'lucide-react';

/** Marks a link that leaves the site. The arrow exits and re-enters on hover. */
export function ArrowOut({ size = 15 }: { size?: number }) {
  return (
    <span className="arrow-out" aria-hidden>
      <ArrowUpRight size={size} />
      <ArrowUpRight size={size} />
    </span>
  );
}
