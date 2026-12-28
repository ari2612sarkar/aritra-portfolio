import { useEffect, useRef, useState, type ReactNode } from 'react';
import { stop3D, useLive3D } from '@/lib/live3d';
import { useTheme } from '@/lib/theme';
import { asset, cx } from '@/lib/utils';

/**
 * The opening of the home page: a pinned 3D environment with the hero and
 * the capability cards scrolling over it. The text never waits for it. A still
 * shows first, the scene loads once the page is idle, and the still remains when
 * the scene is unavailable or the visitor prefers less motion.
 */
export function Stage({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useLive3D();
  const theme = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!live) return;
    let unmount: (() => void) | undefined;
    let cancelled = false;
    const start = () => {
      import('@/three/stage')
        .then(({ mountStage }) => {
          const root = rootRef.current;
          const canvas = canvasRef.current;
          if (!cancelled && root && canvas) unmount = mountStage(root, canvas, () => setReady(true));
        })
        .catch(stop3D);
    };
    // Safari has no requestIdleCallback; a short delay does the same job there.
    const idle = window.requestIdleCallback?.(start, { timeout: 1500 });
    const timer = idle === undefined ? window.setTimeout(start, 250) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      unmount?.();
      setReady(false);
    };
  }, [live]);

  return (
    <div ref={rootRef} data-live={ready || undefined} className="stage relative overflow-clip bg-surface text-primary">
      <div className="absolute inset-0" aria-hidden>
        <div className={cx('top-0 h-lvh w-full overflow-hidden', live ? 'sticky' : 'absolute')}>
          <picture>
            <source media="(max-aspect-ratio: 6/5)" srcSet={asset(`scenes/${theme}/world-tall.webp`)} width={900} height={1500} />
            <img
              src={asset(`scenes/${theme}/world.webp`)}
              alt=""
              width={1600}
              height={1000}
              decoding="async"
              className={cx(
                'stage-still absolute inset-0 h-full w-full object-cover transition-opacity duration-700',
                ready && 'opacity-0',
              )}
            />
          </picture>
          {live && (
            <canvas
              ref={canvasRef}
              className={cx('absolute inset-0 h-full w-full transition-opacity duration-700', !ready && 'opacity-0')}
            />
          )}
        </div>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
