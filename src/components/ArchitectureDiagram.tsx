import { useMemo } from 'react';
import * as m from 'framer-motion/m';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { viewportOnce } from '@/lib/motion';

const WIRE = /([─-╿■-◿←-↓]+)/;

/** The text diagram, revealed top to bottom in the order the system runs. */
export function ArchitectureDiagram({ diagram, label }: { diagram: string; label: string }) {
  const lines = useMemo(() => diagram.split('\n').map((line) => line.split(WIRE)), [diagram]);

  const reduced = useReducedMotion();

  return (
    // Focusable so the wide ones can be scrolled from the keyboard.
    <m.pre
      className="diagram p-5 sm:p-7"
      tabIndex={0}
      role="region"
      aria-label={label}
      initial={reduced ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={viewportOnce}
      transition={{ staggerChildren: Math.min(0.045, 0.9 / lines.length) }}
    >
      {lines.map((parts, i) => (
        <m.span
          key={i}
          className="block min-h-[1lh] w-max"
          variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.35 } } }}
        >
          {parts.map((part, j) =>
            j % 2 ? (
              <span key={j} className="wire">
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </m.span>
      ))}
    </m.pre>
  );
}
