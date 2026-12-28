import { stop3D } from '@/lib/live3d';
import { getTheme, onTheme } from '@/lib/theme';
import { createRenderer, Kit, Painter } from '@/three/kit';
import { looks } from '@/three/look';
import { lite, loop } from '@/three/loop';
import { Vignette, type SceneName } from '@/three/scenes';

type Item = {
  canvas: HTMLCanvasElement;
  paint: CanvasRenderingContext2D;
  vignette: Vignette;
  visible: boolean;
  width: number;
  height: number;
  /** Time not yet shown, because this scene sat out a frame. */
  owed: number;
  /** Its shaders are compiled, so drawing it will not hold up the page. */
  compiled: boolean;
  onReady?: () => void;
};

/**
 * Draws every small scene with one hidden WebGL renderer and copies each frame
 * to that scene's own canvas. Browsers limit how many WebGL contexts a page may
 * hold, so the number of scenes on a page must not decide the number of contexts.
 */
class Deck {
  private readonly surface = document.createElement('canvas');
  private readonly renderer = createRenderer(this.surface, { alpha: true });
  private readonly painter = new Painter(this.renderer);
  private readonly kit = new Kit(this.renderer, lite);
  private readonly items = new Map<HTMLCanvasElement, Item>();
  private readonly offQuality = loop.onQuality(() => {
    this.items.forEach((item) => this.size(item));
    this.fit(true);
  });
  private readonly offTheme = onTheme(() => {
    this.kit.wear(looks[getTheme()]);
    this.items.forEach((item) => item.onReady ?? this.draw(item, this.time, 0));
  });
  private frame = 0;
  private time = 0;
  private readonly resizes = new ResizeObserver((entries) => entries.forEach((e) => this.size(this.items.get(e.target as HTMLCanvasElement))));
  private readonly sight = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const item = this.items.get(e.target as HTMLCanvasElement);
      if (item) item.visible = e.isIntersecting;
    }
    this.sync();
  });

  constructor() {
    this.renderer.autoClear = true;
    this.renderer.setScissorTest(true);
    this.surface.addEventListener('webglcontextlost', stop3D);
  }

  add(canvas: HTMLCanvasElement, name: SceneName, host: HTMLElement, onReady: () => void) {
    const paint = canvas.getContext('2d');
    if (!paint) return () => {};
    const vignette = new Vignette(this.kit, name);
    const item: Item = { canvas, paint, vignette, visible: false, width: 1, height: 1, owed: 0, compiled: false, onReady };
    this.items.set(canvas, item);
    this.size(item);
    this.resizes.observe(canvas);
    this.sight.observe(canvas);
    // Off the main thread where the driver can, because this happens while the page is scrolling.
    const { renderer } = this;
    const compile = renderer.extensions.has('KHR_parallel_shader_compile')
      ? renderer.compileAsync(vignette.scene, vignette.camera)
      : Promise.resolve();
    void compile.then(() => (item.compiled = true));

    const { hover } = vignette;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = canvas.getBoundingClientRect();
      hover.x = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width) * 2 - 1));
      hover.y = Math.max(-1, Math.min(1, ((e.clientY - box.top) / box.height) * 2 - 1));
      hover.on = 1;
    };
    const leave = () => (hover.on = 0);
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);

    return () => {
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      this.resizes.unobserve(canvas);
      this.sight.unobserve(canvas);
      this.items.delete(canvas);
      vignette.dispose();
      this.sync();
    };
  }

  get empty() {
    return this.items.size === 0;
  }

  private size(item?: Item) {
    if (!item) return;
    const { canvas, vignette } = item;
    item.width = Math.max(1, Math.round(canvas.clientWidth * loop.dpr));
    item.height = Math.max(1, Math.round(canvas.clientHeight * loop.dpr));
    vignette.resize(item.width, item.height);
    this.fit();
  }

  /** The shared surface holds the largest scene. The browser copies all of it, so it shrinks when they do. */
  private fit(shrink = false) {
    const { surface } = this;
    const items = [...this.items.values()];
    const width = Math.max(shrink ? 1 : surface.width, ...items.map((item) => item.width));
    const height = Math.max(shrink ? 1 : surface.height, ...items.map((item) => item.height));
    if (width !== surface.width || height !== surface.height) this.renderer.setSize(width, height, false);
  }

  private sync() {
    const any = [...this.items.values()].some((item) => item.visible);
    if (any) loop.add(this.step);
    else loop.remove(this.step);
  }

  /** Scenes take turns, so each runs at half the page's rate. The one under the pointer gets every frame. */
  private readonly step = (time: number, dt: number) => {
    this.frame++;
    this.time = time;
    let turn = this.frame;
    for (const item of this.items.values()) {
      if (!item.visible || !item.compiled) continue;
      item.owed += dt;
      if (turn++ % 2 && !item.vignette.hover.on && !item.onReady) continue;
      this.draw(item, time, item.owed);
      item.owed = 0;
    }
  };

  private draw(item: Item, time: number, dt: number) {
    const { renderer, surface, kit } = this;
    const { canvas, paint, vignette, width, height } = item;
    vignette.frame(time, dt);
    kit.focus(vignette.camera, height);
    renderer.setViewport(0, 0, width, height);
    renderer.setScissor(0, 0, width, height);
    this.painter.paint(vignette.scene, vignette.camera, width, height, loop.samples);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    } else paint.clearRect(0, 0, width, height);
    paint.drawImage(surface, 0, surface.height - height, width, height, 0, 0, width, height);
    item.onReady?.();
    item.onReady = undefined;
  }

  dispose() {
    loop.remove(this.step);
    this.offQuality();
    this.offTheme();
    this.resizes.disconnect();
    this.sight.disconnect();
    this.surface.removeEventListener('webglcontextlost', stop3D);
    this.painter.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

let deck: Deck | undefined;
let idle = 0;

export function mountScene(canvas: HTMLCanvasElement, name: SceneName, host: HTMLElement, onReady: () => void) {
  window.clearTimeout(idle);
  deck ??= new Deck();
  const remove = deck.add(canvas, name, host, onReady);
  return () => {
    remove();
    // Kept for a moment, because the next page often mounts a scene of its own.
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      if (!deck?.empty) return;
      deck.dispose();
      deck = undefined;
    }, 4000);
  };
}
