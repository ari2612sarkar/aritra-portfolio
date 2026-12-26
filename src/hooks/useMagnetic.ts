import { useRef } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Subtle magnetic pull toward the cursor. The element leans a few pixels
 * toward the pointer and springs back on leave — enough to feel responsive,
 * not enough to make the target harder to click.
 */
export function useMagnetic(strength = 0.22, max = 7) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(my, { stiffness: 260, damping: 18, mass: 0.4 });

  const onPointerMove = (e: React.PointerEvent) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    mx.set(Math.max(-max, Math.min(max, dx * strength)));
    my.set(Math.max(-max, Math.min(max, dy * strength)));
  };

  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return { ref, x, y, onPointerMove, onPointerLeave, enabled: !reduced };
}
