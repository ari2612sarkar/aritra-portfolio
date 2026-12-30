import { useEffect, useRef, useState } from 'react';
import { whenIdle } from '@/components/Choreography';
import { stop3D, useLive3D } from '@/lib/live3d';
import { useTheme } from '@/lib/theme';
import { asset, cx } from '@/lib/utils';

/**
 * The particle field behind the whole home page. The text never waits for it: a still of its first
 * shape shows at once, the field itself loads when the page is idle, and the still remains when
 * WebGL is unavailable or the visitor prefers less motion.
 */
export function Backdrop({ onLive }: { onLive: (live: boolean) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useLive3D();
  const theme = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!live) return;
    let unmount: (() => void) | undefined;
    let cancelled = false;
    const cancel = whenIdle(() => {
      import('@/field/mount')
        .then(({ mountField }) => {
          const page = document.getElementById('main');
          const canvas = canvasRef.current;
          if (cancelled || !page || !canvas) return;
          unmount = mountField(page, canvas, () => {
            setReady(true);
            onLive(true);
          });
        })
        .catch(stop3D);
    });
    return () => {
      cancelled = true;
      cancel();
      unmount?.();
      setReady(false);
      onLive(false);
    };
  }, [live, onLive]);

  return (
    <>
      <picture aria-hidden>
        <source media="(max-aspect-ratio: 6/5)" srcSet={asset(`scenes/${theme}/field-tall.webp`)} width={600} height={1000} />
        <img
          src={asset(`scenes/${theme}/field.webp`)}
          alt=""
          width={1120}
          height={700}
          decoding="async"
          className={cx('field-still absolute inset-x-0 top-0 h-lvh w-full object-cover transition-opacity duration-700', ready && 'opacity-0')}
        />
      </picture>
      {live && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cx('pointer-events-none fixed inset-x-0 top-0 h-lvh w-full transition-opacity duration-700', !ready && 'opacity-0')}
        />
      )}
    </>
  );
}
