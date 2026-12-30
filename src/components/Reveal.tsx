import * as m from 'framer-motion/m';
import type { ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { easeOutExpo, viewportOnce } from '@/lib/motion';

type Tag = 'div' | 'li' | 'section' | 'article' | 'p';

/** How something enters. Sections differ in this, so the page does not repeat one gesture. */
const ENTRANCES = {
  /** Text and small blocks: up, a little. */
  rise: { hidden: { opacity: 0, y: 18 }, shown: { opacity: 1, y: 0 }, seconds: 0.6 },
  /** Things that come off a line on their left. */
  slide: { hidden: { opacity: 0, x: -28 }, shown: { opacity: 1, x: 0 }, seconds: 0.7 },
  /** Panels: uncovered from the top edge down. */
  unroll: {
    hidden: { clipPath: 'inset(0% 0% 100% 0%)', y: 30 },
    shown: { clipPath: 'inset(0% 0% 0% 0%)', y: 0 },
    seconds: 0.9,
  },
};

/**
 * The entrance of one element, on its own position, so a long grid arrives row by row instead of
 * all at once. Under reduced motion it is an ordinary element, visible from the start.
 */
export function Reveal({
  as = 'div',
  by = 'rise',
  delay = 0,
  className,
  children,
}: {
  as?: Tag;
  by?: keyof typeof ENTRANCES;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  const Component = m[as];
  const { hidden, shown, seconds } = ENTRANCES[by];
  return (
    <Component
      initial={hidden}
      whileInView={shown}
      viewport={viewportOnce}
      transition={{ duration: seconds, ease: easeOutExpo, delay }}
      className={className}
    >
      {children}
    </Component>
  );
}
