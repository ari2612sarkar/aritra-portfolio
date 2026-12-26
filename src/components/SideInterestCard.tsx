import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { SideInterest } from '@/data/sideInterests';

/** Dashed border and no timeline node: this sits beside the roles, not among them. */
export function SideInterestCard({ item }: { item: SideInterest }) {
  return (
    <div className="rounded-xl border border-dashed border-hairline-strong p-5 sm:p-6">
      <p className="font-mono text-[11px] text-tertiary">Side interest</p>
      <h3 className="mt-2 text-lg font-medium text-primary sm:text-xl">{item.name}</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">{item.body}</p>
      {item.project && (
        <Link
          to={`/projects/${item.project.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent underline-offset-4 hover:underline"
        >
          Read the {item.project.name} case study
          <ArrowUpRight size={14} aria-hidden />
        </Link>
      )}
    </div>
  );
}
