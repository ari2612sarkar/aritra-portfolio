import { ArrowRight } from 'lucide-react';
import { TransitionLink } from '@/components/TransitionLink';
import type { SideInterest } from '@/data/sideInterests';

/** Dashed border and no timeline node: this sits beside the roles, not among them. */
export function SideInterestCard({ item }: { item: SideInterest }) {
  return (
    <div className="rounded-2xl border border-dashed border-hairline-strong p-6 sm:p-7">
      <p className="font-mono text-meta text-tertiary">Side interest</p>
      <h3 className="mt-2 text-h4 font-medium text-primary">{item.name}</h3>
      <p className="mt-2 max-w-measure text-body text-secondary">{item.body}</p>
      {item.project && (
        <TransitionLink
          to={`/projects/${item.project.slug}`}
          className="group mt-4 inline-flex items-center gap-2 text-small"
        >
          <span className="link">Read the {item.project.name} case study</span>
          <ArrowRight
            size={15}
            className="text-accent transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden
          />
        </TransitionLink>
      )}
    </div>
  );
}
