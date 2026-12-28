import { useSyncExternalStore } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * One switch for every 3D scene on the site. When it is off, scenes show their
 * still images and Three.js is never downloaded.
 */
let allowed: boolean | undefined;
/** The first answer of the visit. Layout follows this one, so a later fallback moves nothing. */
let allowedAtStart = false;
const listeners = new Set<() => void>();

function check(): boolean {
  if (allowed !== undefined) return allowed;
  const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  let gl: WebGL2RenderingContext | null = null;
  try {
    // Software rendering would be slower than a still is plain, so it counts as unsupported.
    gl = saver ? null : document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  } catch {
    // Some privacy settings throw instead of returning null.
  }
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  allowedAtStart = Boolean(gl);
  return (allowed = allowedAtStart);
}

/** Falls back to stills for the rest of the visit: context lost, load failed, or too slow. */
export function stop3D() {
  allowed = false;
  listeners.forEach((notify) => notify());
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

export function useLive3D(): boolean {
  const reduced = useReducedMotion();
  const supported = useSyncExternalStore(subscribe, check);
  return supported && !reduced;
}

/** Whether the page leaves room for the scroll story. Stays put if the scene stops partway. */
export function useStoryLayout(): boolean {
  const live = useLive3D();
  const reduced = useReducedMotion();
  return live || (allowedAtStart && !reduced);
}
