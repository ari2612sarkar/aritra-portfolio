import { useEffect, useRef } from 'react';
import { useMedia } from '@/hooks/useMedia';

/** A mouse or trackpad, and no request for less motion or for the system's own colours. */
const WELCOME =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';

/**
 * The ring around the cursor and the light it carries behind the page. Everyone
 * else keeps the normal cursor, and so does everyone until this has loaded.
 */
export function Cursor() {
  const welcome = useMedia(WELCOME);
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!welcome) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    // After the page itself is ready; nothing depends on it.
    const timer = window.setTimeout(() => {
      void import('@/lib/pointer').then(({ followPointer }) => {
        if (!cancelled && ringRef.current && glowRef.current) stop = followPointer(ringRef.current, glowRef.current);
      });
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stop?.();
    };
  }, [welcome]);

  if (!welcome) return null;
  return (
    <>
      <div ref={glowRef} className="cursor-glow fixed" aria-hidden />
      <div ref={ringRef} className="cursor-ring fixed" aria-hidden>
        <i />
      </div>
    </>
  );
}
