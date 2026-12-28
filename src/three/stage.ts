import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stop3D } from '@/lib/live3d';
import { getTheme, onTheme } from '@/lib/theme';
import { clamp01, createRenderer, damp, disposeTree, Kit, Painter, smooth } from '@/three/kit';
import { lite, loop } from '@/three/loop';
import { looks } from '@/three/look';
import { World } from '@/three/world';

gsap.registerPlugin(ScrollTrigger);

/** Pixels drawn per frame at most, about a full HD screen, however large the window is. */
const PIXELS = 2.3e6;
/** Once every group is in its card, only soft, distant shapes are left, and they need less resolution. */
const DISTANT = 0.6;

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

/**
 * Runs the hero environment behind the hero and the capability cards. Scroll
 * position drives it, and the page itself scrolls normally throughout.
 */
export function mountStage(root: HTMLElement, canvas: HTMLCanvasElement, onReady: () => void) {
  const renderer = createRenderer(canvas, { alpha: false });
  const painter = new Painter(renderer);
  const kit = new Kit(renderer, lite);
  const world = new World(kit, lite ? 1000 : 3600);
  const docks = [...root.querySelectorAll<HTMLElement>('[data-dock]')];

  let width = 1;
  let height = 1;
  let top = 0;
  let travel = 0;
  let boxes: ReturnType<typeof layoutBox>[] = [];
  let docked = false;
  let samples = 0;
  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const box = layoutBox(root);
    top = box.y;
    travel = box.h - height;
    boxes = docks.map(layoutBox);
    size();
    world.resize(width, height);
    world.density(loop.density);
  };
  /** Matches the drawing to the current quality, without reading the page. */
  const size = () => {
    const dpr = Math.min(loop.dpr, Math.sqrt(PIXELS / (width * height))) * (docked ? DISTANT : 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    samples = docked ? 0 : loop.samples;
    kit.focus(world.camera, height * dpr);
  };
  const draw = () => painter.paint(world.scene, world.camera, canvas.width, canvas.height, samples);
  measure();

  // Scroll story: the kernel separates on the way to the section heading, then
  // each group moves into its card as that card arrives.
  const story = gsap.context(() => {
    // Just enough easing to smooth a mouse wheel without trailing behind it.
    const lag = lite ? 0.12 : 0.22;
    gsap.to(world.state, {
      split: 1,
      ease: 'none',
      scrollTrigger: { trigger: root, start: () => `top+=${height * 0.06} top`, endTrigger: '[data-beat]', end: 'center 52%', scrub: lag, invalidateOnRefresh: true },
    });
    gsap.to(world.state, { travel: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: lag } });
    gsap.utils.toArray<HTMLElement>('[data-card]').forEach((slot) => {
      gsap.fromTo(
        slot.firstElementChild,
        { y: lite ? 36 : 90, rotationX: lite ? 0 : 10, transformPerspective: 1300, transformOrigin: '50% 100%' },
        { y: 0, rotationX: 0, ease: 'power2.out', scrollTrigger: { trigger: slot, start: 'top bottom', end: 'top 60%', scrub: lag } },
      );
    });
    gsap.fromTo(
      '[data-handoff]',
      { clipPath: 'inset(-4px -4px 100% -4px)' },
      { clipPath: 'inset(-4px -4px 0% -4px)', ease: 'none', scrollTrigger: { trigger: '[data-handoff]', start: 'top 88%', end: 'bottom 60%', scrub: lag } },
    );
  }, root);

  const amounts = docks.map(() => 0);
  let owed = 0;
  let skip = false;
  const step = (time: number, passed: number) => {
    // Once every group is in its card only the distance still moves, so half the frames will do.
    owed += passed;
    const away = amounts.every((a) => a > 0.99);
    skip = !skip && away;
    if (skip) return;
    if (away !== docked) {
      docked = away;
      size();
    }
    const dt = owed;
    owed = 0;
    // The canvas is pinned until the stage ends, then scrolls away with it.
    const pinned = Math.min(Math.max(window.scrollY - top, 0), travel) + top;
    const heights = boxes.map((box) => (box.y + box.h / 2 - pinned) / height);
    // All four groups set off together when the first card appears, each timed to
    // reach its own card as that card does.
    const gone = 1.06 - Math.min(...heights);
    boxes.forEach((box, i) => {
      const x = (box.x + box.w / 2) / width;
      const y = heights[i];
      const left = Math.max(0, y - 0.64);
      amounts[i] = damp(amounts[i], gone <= 0 ? 0 : clamp01(gone / (gone + left)), 12, dt);
      // A group with far to go fades on the way, so it does not cross a card that is being read.
      const hidden = smooth(0.02, 0.22, amounts[i]) * clamp01(left / 0.45);
      Object.assign(world.docks[i], { x: x * 2 - 1, y: 1 - y * 2, amount: amounts[i], hidden });
      const shown = smooth(0.5, 0.95, amounts[i]).toFixed(3);
      if (docks[i].style.getPropertyValue('--docked') !== shown) docks[i].style.setProperty('--docked', shown);
    });
    world.frame(time, dt);
    draw();
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    world.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('webglcontextlost', stop3D);
  const resizes = new ResizeObserver(measure);
  resizes.observe(canvas);
  resizes.observe(root);
  const offQuality = loop.onQuality(() => {
    size();
    world.density(loop.density);
    // Resizing clears the canvas, so it is filled again before anyone sees it.
    draw();
  });
  const offTheme = onTheme(() => {
    kit.wear(looks[getTheme()]);
    draw();
  });

  let live = true;
  let inView = true;
  let visibility: IntersectionObserver | undefined;
  // Compiling in parallel, where the driver can, keeps the page responsive meanwhile.
  const compiled = renderer.extensions.has('KHR_parallel_shader_compile')
    ? renderer.compileAsync(world.scene, world.camera)
    : Promise.resolve();
  void compiled.then(async () => {
    if (!live) return;
    step(21, 0);
    renderer.compile(...painter.warm);
    // Only the opening shows what a whole frame costs; later the scene is mostly tucked into its cards.
    loop.probe = async () => (docked || !inView ? undefined : painter.time(draw));
    // The still is on screen meanwhile, so the scene first appears at a quality this machine can hold.
    await loop.start();
    if (!live) return;
    step(21, 0);
    onReady();
    visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) loop.add(step);
      else loop.remove(step);
    });
    visibility.observe(root);
  });

  return () => {
    live = false;
    loop.remove(step);
    loop.probe = undefined;
    offQuality();
    offTheme();
    story.revert();
    visibility?.disconnect();
    resizes.disconnect();
    window.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('webglcontextlost', stop3D);
    docks.forEach((dock) => dock.style.removeProperty('--docked'));
    disposeTree(world.scene);
    painter.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
