import { useEffect } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/** Runs a task when the page has nothing better to do. Safari has no requestIdleCallback. */
export function whenIdle(task: () => void) {
  const idle = window.requestIdleCallback?.(task, { timeout: 1200 });
  const timer = idle === undefined ? window.setTimeout(task, 200) : undefined;
  return () => {
    if (idle !== undefined) window.cancelIdleCallback(idle);
    window.clearTimeout(timer);
  };
}

/**
 * Starts smooth scrolling for the visit and the scroll-linked scenes of each page. Neither is
 * downloaded before the page can be read, nor at all when less motion is asked for.
 */
export function Choreography({ page }: { page: string }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const cancel = whenIdle(() => {
      void import('@/motion/scroll').then(({ startScroll }) => {
        if (!cancelled) stop = startScroll();
      });
    });
    return () => {
      cancelled = true;
      cancel();
      stop?.();
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    let unmount: (() => void) | undefined;
    let cancelled = false;
    const cancel = whenIdle(() => {
      void import('@/motion/scenes').then(({ mountScenes }) => {
        const main = document.getElementById('main');
        if (!cancelled && main) unmount = mountScenes(main);
      });
    });
    return () => {
      cancelled = true;
      cancel();
      unmount?.();
    };
  }, [reduced, page]);

  return null;
}
