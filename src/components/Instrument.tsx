import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { InstrumentName } from '@/instruments/names';
import { cx } from '@/lib/utils';

/**
 * A project's animated diagram. Its code loads as it approaches the screen, it runs only while
 * visible, and it is a single still frame when less motion is asked for. It is decorative by itself:
 * callers put what it shows into words beside it.
 */
export function Instrument({ name, className }: { name: InstrumentName; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let unmount: (() => void) | undefined;
    let cancelled = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void import('@/instruments').then(({ drawings, mountDrawing }) => {
          if (cancelled) return;
          // The whole project responds to the pointer, not only the picture.
          unmount = mountDrawing(canvas, drawings[name], canvas.closest<HTMLElement>('[data-host]') ?? canvas, reduced);
        });
      },
      { rootMargin: '500px 0px' },
    );
    near.observe(canvas);
    return () => {
      cancelled = true;
      near.disconnect();
      unmount?.();
    };
  }, [name, reduced]);

  return <canvas ref={canvasRef} className={cx('block w-full', className)} aria-hidden />;
}
