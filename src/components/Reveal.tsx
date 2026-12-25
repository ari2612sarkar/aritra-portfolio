import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { reveal, viewportOnce } from '@/lib/motion';

/** Wraps children in the standard scroll-reveal animation. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
