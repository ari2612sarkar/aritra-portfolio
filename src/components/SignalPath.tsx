import { useRef, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';

/** A project's pipeline stages in order, taken from its architecture. Lights left to right. */
export function SignalPath({ stages, label }: { stages: string[]; label: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const lit = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });

  return (
    <div className="@container">
      <ol ref={ref} className="signal-path" data-lit={lit} aria-label={label}>
        {stages.map((stage, i) => (
          <li key={stage} style={{ '--i': i } as CSSProperties}>
            {i < stages.length - 1 && <i aria-hidden />}
            {stage}
          </li>
        ))}
      </ol>
    </div>
  );
}
