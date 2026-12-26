import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useMagnetic } from '@/hooks/useMagnetic';

/**
 * Wraps a control so it leans a few pixels toward the cursor and springs back.
 * Inert under reduced motion; the wrapper stays so layout never shifts.
 */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const { ref, x, y, onPointerMove, onPointerLeave } = useMagnetic();
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={className}
    >
      {children}
    </motion.div>
  );
}
