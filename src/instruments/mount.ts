import { loop } from '@/field/loop';
import { onTheme } from '@/lib/theme';
import { Pen, readInk, type Drawing, type Hover } from '@/instruments/pen';

/** Beyond this the difference no longer shows, and the cost still does. */
const SHARPEST = 1.75;
/** The most of the page's time one drawing may take. An expensive one draws less often, so scrolling stays even. */
const SHARE = 0.16;

/**
 * Runs one drawing on its canvas. It draws only while on screen, from the shared loop, and starts
 * its story when it is first seen. With `still`, it draws a single frame and no more.
 */
export function mountDrawing(canvas: HTMLCanvasElement, drawing: Drawing, host: HTMLElement, still: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;
  const pen = new Pen(ctx);
  const dpr = Math.min(window.devicePixelRatio || 1, SHARPEST);
  const hover: Hover = { x: 0.5, y: 0.5, on: 0 };
  let over = false;
  let paint: ReturnType<Drawing['layout']> | undefined;
  let clock = still ? drawing.poster : 0;
  /** Seconds one drawing takes, evened out, and seconds since the last. */
  let cost = 0;
  let waited = 0;

  const draw = () => {
    if (!paint) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, pen.w, pen.h);
    paint(pen, clock, hover);
  };
  const step = (_: number, dt: number) => {
    clock += dt;
    hover.on += ((over ? 1 : 0) - hover.on) * (1 - Math.exp(-6 * dt));
    waited += dt;
    if (waited < cost / SHARE) return;
    waited = 0;
    const start = performance.now();
    draw();
    cost += ((performance.now() - start) / 1000 - cost) * 0.15;
  };

  const sizes = new ResizeObserver(() => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h || (w === pen.w && h === pen.h)) return;
    pen.w = w;
    pen.h = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    paint = drawing.layout(w, h);
    draw();
  });
  sizes.observe(canvas);
  const offTheme = onTheme(() => {
    pen.ink = readInk();
    draw();
  });
  let live = true;
  // Drawn once more in the right typeface, if that arrives after the first frame.
  void document.fonts.load('400 11px "JetBrains Mono"').then(() => live && draw());

  const listeners = new AbortController();
  let seen: IntersectionObserver | undefined;
  if (!still) {
    seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? loop.add(step) : loop.remove(step)));
    seen.observe(canvas);
    const options = { passive: true, signal: listeners.signal };
    let box: DOMRect | undefined;
    host.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        box ??= canvas.getBoundingClientRect();
        over = true;
        hover.x = (e.clientX - box.left) / box.width;
        hover.y = (e.clientY - box.top) / box.height;
      },
      options,
    );
    host.addEventListener('pointerleave', () => (over = false), options);
    window.addEventListener('scroll', () => (box = undefined), options);
  }

  return () => {
    live = false;
    loop.remove(step);
    seen?.disconnect();
    sizes.disconnect();
    listeners.abort();
    offTheme();
  };
}
