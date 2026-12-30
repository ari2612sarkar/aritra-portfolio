import { useSyncExternalStore } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * One switch for the live background. When it is off, a still image takes its place and none of the
 * code that draws it is downloaded.
 */
let allowed: boolean | undefined;
/** The first answer of the visit. Layout follows this one, so a later fallback moves nothing. */
let allowedAtStart = false;
const listeners = new Set<() => void>();

/** Renderers that draw on the processor. Browsers do not always admit to them when asked to refuse. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function drawsInSoftware(gl: WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return SOFTWARE.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}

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
  allowedAtStart = Boolean(gl && !drawsInSoftware(gl));
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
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
