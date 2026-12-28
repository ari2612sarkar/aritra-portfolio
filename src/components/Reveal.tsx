import * as m from 'framer-motion/m';
import type { ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { easeOutExpo, viewportOnce } from '@/lib/motion';

type Tag = 'div' | 'li' | 'section' | 'article' | 'p';

/**
 * The site's one scroll reveal. Each element triggers on its own position, so
 * a long grid reveals row by row instead of all at once when its top appears.
 * Under reduced motion it is an ordinary element, visible from the start.
 */
export function Reveal({
  as = 'div',
  delay = 0,
  className,
  children,
}: {
  as?: Tag;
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
  return (
    <Component
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.55, ease: easeOutExpo, delay }}
      className={className}
    >
      {children}
    </Component>
  );
}
