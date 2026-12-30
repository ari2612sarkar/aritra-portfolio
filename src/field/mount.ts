import { stop3D } from '@/lib/live3d';
import { getTheme, onTheme } from '@/lib/theme';
import { clamp01, damp, Field, lerp, smooth, type Placed } from '@/field/engine';
import type { Form } from '@/field/forms';
import { lite, loop } from '@/field/loop';

/** Pixels drawn per frame at most, about a full HD screen, however large the window is. */
const PIXELS = 2.3e6;
const COUNT = lite ? 7800 : 22500;
/** Share of the particles needed while only loose ones are showing. */
const SPARSE = 0.34;

/** Below this width to height the page is laid out for an upright screen. */
const TALL = 0.95;

/** How each section's shape is held, and how much room it takes. */
const POSES: Partial<Record<Form, Pick<Placed, 'pitch' | 'yaw' | 'scale'>>> = {
  seam: { pitch: 0.08, yaw: -0.24, scale: 0.6 },
  ridge: { pitch: 0.3, yaw: -0.3, scale: 0.62 },
  clusters: { pitch: 0.1, yaw: 0.2, scale: 0.6 },
  waves: { pitch: 0.5, yaw: 0.35, scale: 0.72 },
  branches: { pitch: 0, yaw: 0.35, scale: 0.5 },
  slash: { pitch: 0, yaw: 0.3, scale: 0.6 },
};

/** Position in the page from layout alone, so running transforms do not shift it. */
function layoutBox(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}
type Box = ReturnType<typeof layoutBox>;

/**
 * Lets the page direct the field. The hero's ring separates into the four disciplines, each part
 * settles into its card, and every later section with a `data-form` draws the loose particles
 * together beside its heading and lets them go again. All of it follows from the scroll position,
 * so it runs the same way backwards.
 */
export function mountField(page: HTMLElement, canvas: HTMLCanvasElement, onReady: () => void) {
  const field = new Field(canvas, COUNT);
  const docks = [...page.querySelectorAll<HTMLElement>('[data-dock]')];
  const beat = page.querySelector<HTMLElement>('[data-beat]');
  const headings = [...page.querySelectorAll<HTMLElement>('[data-form]')];
  const plates = [...page.querySelectorAll<HTMLElement>('[data-plate]')];

  let width = 1;
  let height = 1;
  let dockBoxes: Box[] = [];
  let shapes: { form: Form; middle: number; last: boolean }[] = [];
  let beatMiddle = 1;
  let leave = 1;
  let covers: Box[] = [];

  const size = () => {
    field.resize(width, height, Math.min(loop.dpr, Math.sqrt(PIXELS / (width * height))));
  };
  const measure = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    dockBoxes = docks.map(layoutBox);
    const middle = beat && layoutBox(beat);
    beatMiddle = middle ? middle.y + middle.h / 2 : height;
    const lowest = Math.max(...dockBoxes.map((b) => b.y + b.h), height);
    leave = lowest;
    covers = plates.map(layoutBox);
    shapes = headings.map((el, i) => {
      const box = layoutBox(el);
      const title = el.querySelector('h2');
      // An upright screen has no room beside the text, so the shape sits in the gap above the title.
      const middle = title && width / height < TALL ? layoutBox(title).y - 96 : box.y + box.h / 2;
      return { form: el.dataset.form as Form, middle, last: i === headings.length - 1 };
    });
    size();
  };

  const loose: Placed = { form: 'dust', x: 0, y: 0, scale: 1, level: 0.62, pitch: 0, yaw: 0 };
  const core: Placed = { form: 'core', x: 0, y: 0, scale: 1, level: 1, pitch: -0.35, yaw: 0.72 };
  const parts: Placed = { ...loose, form: 'disciplines', level: 1 };
  const shape: Placed = { ...loose };
  const amounts = docks.map(() => 0);
  const mouse = { x: 0, y: 0, on: 0 };
  const eased = { x: 0, y: 0, on: 0 };

  const compose = (time: number, dt: number) => {
    const y = window.scrollY;
    const { aspect } = field;
    const tall = aspect < TALL;

    eased.x = damp(eased.x, mouse.x, 7, dt);
    eased.y = damp(eased.y, mouse.y, 7, dt);
    eased.on = damp(eased.on, mouse.on, 4, dt);
    field.pointer = { x: eased.x * aspect, y: -eased.y, strength: eased.on };
    field.sway = { x: eased.x * eased.on, y: eased.y * eased.on };
    field.drift = y / height;
    loose.pitch = eased.y * 0.03 * eased.on;
    loose.yaw = eased.x * 0.05 * eased.on;

    let share = 1;
    if (docks.length && y < leave) {
      const start = height * 0.05;
      const split = clamp01((y - start) / Math.max(1, beatMiddle - height * 0.54 - start));
      core.scale = tall ? aspect * 0.86 : Math.min(0.94, aspect * 0.5);
      core.x = tall ? 0 : aspect * 0.5;
      core.y = tall ? 0.52 : -0.02;
      // The view closes in a little before the ring comes apart.
      core.scale *= 1 + split * 0.22;
      core.yaw = 0.72 + Math.sin(time * 0.17) * 0.08 + eased.x * 0.16 * eased.on - split * 0.5;
      core.pitch = -0.35 + Math.sin(time * 0.13) * 0.05 + eased.y * 0.12 * eased.on;

      // All four set off when the first card appears, each timed to arrive as its own card does.
      const middles = dockBoxes.map((b) => (b.y + b.h / 2 - y) / height);
      const gone = 1.06 - Math.min(...middles);
      dockBoxes.forEach((box, i) => {
        const left = Math.max(0, middles[i] - 0.62);
        amounts[i] = damp(amounts[i], gone <= 0 ? 0 : clamp01(gone / (gone + left)), 14, dt);
        const amount = smooth(0, 1, amounts[i]);
        const home = {
          x: (i % 2 ? 1 : -1) * aspect * (tall ? 0.5 : 0.68),
          y: (i < 2 ? 1 : -1) * (tall ? 0.7 : 0.5) - (y - beatMiddle + height / 2) / height * 0.5,
          scale: tall ? aspect * 0.42 : 0.3,
        };
        const dock = field.docks[i];
        dock.x = lerp(home.x, ((box.x + box.w / 2) / width * 2 - 1) * aspect, amount);
        dock.y = lerp(home.y, 1 - middles[i] * 2, amount);
        dock.scale = lerp(home.scale, Math.min(box.h / height, (box.w / height) * 0.86) * 0.94, amount);
        // Fades on a long way, so it does not cross a card that is being read.
        dock.level = 1 - smooth(0.02, 0.2, amounts[i]) * clamp01(left / 0.45);
      });
      const last = Math.max(...middles);
      if (last > 0.28 || split < 1) {
        field.from = core;
        field.to = parts;
        field.mix = split;
      } else {
        field.from = parts;
        field.to = loose;
        field.mix = smooth(0.28, -0.12, last);
      }
    } else {
      let near: (typeof shapes)[number] | undefined;
      let amount = 0;
      for (const s of shapes) {
        const at = (s.middle - y) / height;
        const k = smooth(1.3, 0.74, at) * (s.last ? lerp(0.55, 1, smooth(-0.5, 0.2, at)) : smooth(-0.3, 0.26, at));
        if (k > amount) {
          amount = k;
          near = s;
        }
      }
      field.from = loose;
      field.mix = amount;
      if (near) {
        const at = (near.middle - y) / height;
        const pose = POSES[near.form] ?? { pitch: 0, yaw: 0, scale: 0.6 };
        shape.form = near.form;
        shape.scale = pose.scale * (tall ? aspect * 0.95 : Math.min(1.1, aspect * 0.62));
        shape.x = aspect * (tall ? 0.24 : 0.52);
        // Moves slower than the page, which sets it behind the text.
        shape.y = (0.5 - Math.max(at, near.last ? 0.3 : -1)) * (tall ? 1.85 : 1.35);
        // The last one stays to the end of the page, and steps back behind what is there.
        shape.level = (tall ? 0.85 : 0.95) * (near.last ? lerp(tall ? 0.25 : 0.45, 1, smooth(-0.4, 0.2, at)) : 1);
        shape.pitch = pose.pitch + eased.y * 0.12 * eased.on;
        shape.yaw = pose.yaw + (at - 0.5) * 0.7 + eased.x * 0.16 * eased.on + Math.sin(time * 0.2) * 0.04;
      }
      field.to = near ? shape : loose;
      share = lerp(SPARSE, 1, smooth(0, 0.3, amount));
    }
    loop.calm = share < 0.4;
    field.density(loop.density * share);
  };

  const draw = (time: number) => field.draw(time);
  let clock = 21;
  const step = (time: number, dt: number) => {
    clock = time;
    // A plate's corners are cut until it is well up the screen, so only a full cover counts.
    const y = window.scrollY;
    if (covers.some((b) => b.y < y - height * 0.05 && b.y + b.h > y + height)) return;
    compose(time, dt);
    draw(time);
  };

  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.on = 1;
    },
    options,
  );
  document.documentElement.addEventListener('pointerleave', () => (mouse.on = 0), options);
  canvas.addEventListener('webglcontextlost', stop3D, options);

  const sizes = new ResizeObserver(measure);
  const offQuality = loop.onQuality(() => {
    size();
    // Resizing clears the canvas, so it is filled again before anyone sees it.
    draw(clock);
  });
  const offTheme = onTheme(() => {
    field.wear(getTheme());
    draw(clock);
  });

  let live = true;
  void field
    .compiled()
    .then(async () => {
      if (!live) return;
      field.wear(getTheme());
      sizes.observe(canvas);
      sizes.observe(page);
      measure();
      compose(clock, 1);
      loop.probe = () => field.cost(() => draw(clock));
      // The still is on screen meanwhile, so the field first appears at a quality this machine can hold.
      await loop.start();
      if (!live) return;
      step(clock, 1);
      onReady();
      loop.add(step);
    })
    .catch(stop3D);

  return () => {
    live = false;
    loop.remove(step);
    loop.probe = undefined;
    loop.calm = false;
    offQuality();
    offTheme();
    sizes.disconnect();
    listeners.abort();
    field.dispose();
  };
}
