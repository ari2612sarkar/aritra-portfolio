import type { Theme } from '@/lib/theme';
import { createRenderer, Kit, Painter } from '@/three/kit';
import { looks } from '@/three/look';
import { Vignette, type SceneName } from '@/three/scenes';
import { World } from '@/three/world';

/** Draws one frame of a scene at a fixed time. Used by posters.mjs through the dev server. */
export function still(
  canvas: HTMLCanvasElement,
  name: SceneName | 'world',
  { theme, width, height, time, split = 0, travel = 0 }: { theme: Theme; width: number; height: number; time: number; split?: number; travel?: number },
) {
  const world = name === 'world';
  const renderer = createRenderer(canvas, { alpha: !world });
  renderer.setSize(width, height, false);
  const kit = new Kit(renderer, false, looks[theme]);
  kit.grain.value = 0;
  const view = world ? new World(kit, width < height ? 1600 : 3600) : new Vignette(kit, name);
  view.resize(width, height);
  if (view instanceof World) Object.assign(view.state, { split, travel });
  kit.focus(view.camera, height);
  const step = 1 / 30;
  for (let t = world ? time - 3 : 0; t < time; t += step) view.frame(t, step);
  new Painter(renderer).paint(view.scene, view.camera, width, height, 4);
}
