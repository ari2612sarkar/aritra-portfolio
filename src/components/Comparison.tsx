import * as m from 'framer-motion/m';
import type { ComparisonData } from '@/data/projects';
import { easeOutExpo, viewportOnce } from '@/lib/motion';

/** Before and after bars for one measured change. Both bars of a row share a scale. */
export function Comparison({ data, limit }: { data: ComparisonData; limit?: number }) {
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-meta text-secondary">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden />
          {data.before}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full accent-fill" aria-hidden />
          {data.after}
        </span>
      </div>
      <dl className="space-y-6">
        {data.rows.slice(0, limit).map((row) => {
          const max = row.max ?? Math.max(row.before.amount, row.after.amount);
          return (
            <div key={row.label}>
              <dt className="flex items-baseline justify-between gap-4 text-small text-primary">
                {row.label}
                <span className="font-mono text-meta text-accent">{row.change}</span>
              </dt>
              {[row.before, row.after].map((side, i) => (
                <dd key={i} className="mt-2 grid grid-cols-[1fr_6.25rem] items-center gap-3">
                  <span className="h-1.5 overflow-hidden rounded-full bg-hairline" aria-hidden>
                    <m.span
                      className={`block h-full origin-left rounded-full ${i ? 'accent-fill' : 'bg-tertiary'}`}
                      style={{ width: `${(side.amount / max) * 100}%` }}
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={viewportOnce}
                      transition={{ duration: 0.9, ease: easeOutExpo, delay: 0.1 + i * 0.15 }}
                    />
                  </span>
                  <span className="text-right font-mono text-meta tabular-nums text-secondary">
                    <span className="sr-only">{i ? data.after : data.before}: </span>
                    {side.text}
                  </span>
                </dd>
              ))}
            </div>
          );
        })}
      </dl>
    </div>
  );
}
