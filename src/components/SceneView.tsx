import { useEffect, useRef, useState } from 'react';
import { stop3D, useLive3D } from '@/lib/live3d';
import { useTheme } from '@/lib/theme';
import { asset, cx } from '@/lib/utils';
import type { SceneName } from '@/three/scenes';

/**
 * A small 3D scene. The still image is always there; the live version loads as
 * the scene approaches the viewport and fades in over it. Decorative by itself,
 * so callers put what it shows into words beside it.
 */
export function SceneView({ name, className }: { name: SceneName; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useLive3D();
  const theme = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!live || !box) return;
    let unmount: (() => void) | undefined;
    let cancelled = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import('@/three/deck')
          .then(({ mountScene }) => {
            const canvas = canvasRef.current;
            if (cancelled || !canvas) return;
            // The whole card responds to the pointer, not only the picture.
            const host = box.closest<HTMLElement>('[data-scene-host]') ?? box;
            unmount = mountScene(canvas, name, host, () => setReady(true));
          })
          .catch(stop3D);
      },
      { rootMargin: '350px 0px' },
    );
    near.observe(box);
    return () => {
      cancelled = true;
      near.disconnect();
      unmount?.();
      setReady(false);
    };
  }, [live, name]);

  return (
    <div ref={boxRef} className={cx('relative', className)} aria-hidden>
      <img
        src={asset(`scenes/${theme}/${name}.webp`)}
        srcSet={`${asset(`scenes/${theme}/${name}-small.webp`)} 440w, ${asset(`scenes/${theme}/${name}.webp`)} 880w`}
        // Under a live scene the still is only on screen for a moment, so the small one will do.
        sizes={live ? '13rem' : '(min-width: 1024px) 36rem, 92vw'}
        alt=""
        width={880}
        height={550}
        loading="lazy"
        decoding="async"
        className={cx('absolute inset-0 h-full w-full object-contain transition-opacity duration-500', ready && 'opacity-0')}
      />
      {live && (
        <canvas
          ref={canvasRef}
          className={cx('absolute inset-0 h-full w-full transition-opacity duration-500', !ready && 'opacity-0')}
        />
      )}
    </div>
  );
}
