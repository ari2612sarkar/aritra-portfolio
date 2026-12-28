import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stop3D } from '@/lib/live3d';
import { getTheme, onTheme } from '@/lib/theme';
import { clamp01, createRenderer, damp, disposeTree, Kit, smooth } from '@/three/kit';
import { lite, loop } from '@/three/loop';
import { looks } from '@/three/look';
import { World } from '@/three/world';

gsap.registerPlugin(ScrollTrigger);

/** Pixels drawn per frame at most, about a full HD screen, however large the window is. */
const PIXELS = 2.3e6;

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
  // Dense screens hide jagged edges by themselves; only the others pay for antialiasing.
  const renderer = createRenderer(canvas, { alpha: false, antialias: !lite && window.devicePixelRatio < 1.5 });
  const kit = new Kit(renderer, lite);
  const world = new World(kit, lite ? 1000 : 3600);
  const docks = [...root.querySelectorAll<HTMLElement>('[data-dock]')];

  let width = 1;
  let height = 1;
  let top = 0;
  let travel = 0;
  let boxes: ReturnType<typeof layoutBox>[] = [];
  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const box = layoutBox(root);
    top = box.y;
    travel = box.h - height;
    boxes = docks.map(layoutBox);
    const dpr = Math.min(loop.dpr, Math.sqrt(PIXELS / (width * height)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    world.resize(width, height);
    world.density(loop.density);
    kit.focus(world.camera, height * dpr);
  };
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
    skip = !skip && amounts.every((a) => a > 0.99);
    if (skip) return;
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
    renderer.render(world.scene, world.camera);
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
  const offQuality = loop.onQuality(measure);
  const offTheme = onTheme(() => {
    kit.wear(looks[getTheme()]);
    renderer.render(world.scene, world.camera);
  });

  let live = true;
  let visibility: IntersectionObserver | undefined;
  // Compiling in parallel, where the driver can, keeps the page responsive meanwhile.
  const compiled = renderer.extensions.has('KHR_parallel_shader_compile')
    ? renderer.compileAsync(world.scene, world.camera)
    : Promise.resolve();
  void compiled.then(() => {
    if (!live) return;
    step(21, 0);
    onReady();
    visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? loop.add(step) : loop.remove(step)));
    visibility.observe(root);
  });

  return () => {
    live = false;
    loop.remove(step);
    offQuality();
    offTheme();
    story.revert();
    visibility?.disconnect();
    resizes.disconnect();
    window.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('webglcontextlost', stop3D);
    docks.forEach((dock) => dock.style.removeProperty('--docked'));
    disposeTree(world.scene);
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
