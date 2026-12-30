import { clamp01, during, lerp, seeded, type Drawing, type Vec } from '@/instruments/pen';

const LAYERS = 8;
const STEP = 1.5;

/** One token at a time. Arcs reach back to the tokens it attends to, the grid records them, and eight blocks pass the result up. */
export const forgegpt: Drawing = {
  poster: 13.72 * STEP,
  layout(w, h) {
    const wide = w > 420;
    const N = wide ? 16 : 13;
    const random = seeded(43);
    // Stable attention: some earlier tokens matter more, and the nearest always count.
    const pull = Array.from({ length: 64 }, () => random() ** 2.4);
    const weigh = (row: number, col: number) => {
      if (col > row) return 0;
      const near = Math.exp(-(row - col) * 0.7);
      return clamp01(near * 0.75 + pull[(col * 7 + row * 3) % 64] * 0.8);
    };
    const pad = w * 0.075;
    const cell = (w - pad * 2) / N;
    const strip = h * 0.9;
    const spot = (i: number): Vec => [pad + (i + 0.5) * cell, strip];
    const grid = { size: Math.min(h * 0.37, w * 0.42), x: 0, y: h * 0.09 };
    grid.x = w - pad - grid.size;
    const g = grid.size / N;
    const stack = { x: pad, y: grid.y, w: w * (wide ? 0.32 : 0.25), h: grid.size };
    const widths = Array.from({ length: 64 }, () => 0.45 + random() * 0.5);

    return (pen, time, hover) => {
      const { ink } = pen;
      const intro = during(0, 1.2, time);
      const count = time / STEP;
      const head = Math.floor(count);
      const p = count - head;
      // Rows come and go so the newest is always the last one, once the window is full.
      const shift = Math.max(0, head - (N - 1));
      const slide = shift > 0 ? 1 - during(0, 0.25, p) : 0;
      const picked = hover.on > 0.4 && hover.y > 0.05 ? Math.round(hover.x * N - 0.5) : -1;
      const newest = Math.min(head, N - 1);
      const active = picked >= 0 && picked <= newest ? picked : newest;

      // The grid: causal, so its upper half stays empty.
      for (let r = 0; r <= newest; r++) {
        for (let c = 0; c <= r; c++) {
          const v = weigh(r + shift, c + shift);
          const on = r === newest ? during(c / N, c / N + 0.25, p * 1.5) : 1;
          pen.bar(grid.x + c * g + 1, grid.y + r * g + 1, g - 2, g - 2, r === active ? ink.accent : ink.warm, (0.07 + v * (r === active ? 0.93 : 0.55)) * on * intro);
        }
      }
      pen.line([[grid.x, grid.y], [grid.x + grid.size, grid.y + grid.size]], ink.quiet, { alpha: 0.5 * intro });
      pen.line([[grid.x, grid.y], [grid.x, grid.y + grid.size], [grid.x + grid.size, grid.y + grid.size]], ink.quiet, { alpha: 0.5 * intro });

      // Eight blocks. The signal leaves the token strip and climbs them.
      const climb = during(0.35, 0.95, p) * (LAYERS + 1);
      for (let l = 0; l < LAYERS; l++) {
        const y = stack.y + stack.h - ((l + 0.5) / LAYERS) * stack.h;
        const on = Math.exp(-((climb - l - 0.5) ** 2) * 1.6);
        const left = stack.x + l * 3;
        pen.bar(left, y - 1, stack.w * intro, 2, ink.quiet, 0.35);
        pen.bar(left, y - 1.5, stack.w * during(l, l + 1, climb), 3, ink.accent, 0.25 + on * 0.75);
        pen.glow([left + stack.w * during(l, l + 1, climb), y], 18, on * 0.35);
        pen.label(String(l + 1), [left + stack.w + 10, y], { size: 10, alpha: 0.6 + on * 0.4, color: on > 0.4 ? ink.text : ink.quiet });
      }

      // Arcs from the token being written back to what it attends to.
      const from = spot(active);
      for (let c = 0; c < active; c++) {
        const v = weigh(active + shift, c + shift);
        if (v < 0.08) continue;
        const to = spot(c);
        const span = from[0] - to[0];
        const lift = Math.min(h * 0.32, 16 + span * 0.55);
        const grow = picked >= 0 ? 1 : during(0.05, 0.4, p);
        pen.trace(
          (s) => [lerp(from[0], to[0], s), strip - cell * 0.42 - Math.sin(s * Math.PI) ** 0.8 * lift],
          v > 0.45 ? ink.accent : ink.warm,
          { to: grow, width: 0.6 + v * 2.2, alpha: 0.16 + v * 0.8 },
        );
      }

      for (let i = 0; i <= newest; i++) {
        const [x, y] = spot(i + slide);
        const mine = i === newest ? during(0, 0.3, p) : 1;
        const v = i === active ? 1 : weigh(active + shift, i + shift);
        const tw = (cell - 5) * widths[(i + shift) % 64] * mine;
        pen.bar(x - tw / 2, y - 4, tw, 8, i === active ? ink.hot : ink.accent, i === active ? 1 : 0.18 + v * 0.8);
      }
      pen.line([[pad, strip + 13], [pad + (w - pad * 2) * intro, strip + 13]], ink.quiet, { alpha: 0.4 });
      if (wide) {
        pen.label('8 blocks', [stack.x, stack.y - 14]);
        pen.label('attention', [grid.x, grid.y - 14]);
      }
      const [x, y] = spot(Math.min(newest + 1, N - 1));
      if (newest < N - 1) pen.bar(x - cell * 0.3, y - 6, 1.5, 12, ink.text, Math.sin(time * 7) > 0 ? 0.9 : 0.1);
    };
  },
};
