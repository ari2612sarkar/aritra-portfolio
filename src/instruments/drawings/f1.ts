import { during, lerp, seeded, type Drawing, type Vec } from '@/instruments/pen';

const CARS = 20;
const LOOP = 9;

/** A staggered starting grid. Each starter is scored in turn, and the three strongest move up to the podium. */
export const f1: Drawing = {
  poster: 7,
  layout(w, h) {
    const random = seeded(3);
    // Mostly in grid order, as qualifying suggests, with some surprises further back.
    const score = Array.from({ length: CARS }, (_, i) => Math.max(0.05, 0.92 - i * 0.055 + (random() - 0.5) * 0.3 + (i === 5 ? 0.42 : 0)));
    const order = score.map((_, i) => i).sort((a, b) => score[b] - score[a]);
    const near = { x: w * 0.1, y: h * 0.73 };
    const far = { x: w * 0.96, y: h * 0.5 };
    // Seen from beside pole position, so slots shrink towards the back row.
    const slot = (i: number) => {
      const back = (CARS - 1 - i) / (CARS - 1);
      const s = 1 - (1 - back) ** 1.35;
      const size = lerp(0.42, 1.3, back ** 1.2);
      const side = i % 2 ? 1 : -1;
      return { x: lerp(far.x, near.x, s) + side * w * 0.004, y: lerp(far.y, near.y, s ** 1.15) + side * h * 0.075 * size, size };
    };
    const slots = Array.from({ length: CARS }, (_, i) => slot(i));
    const steps: Vec[] = [[w * 0.7, h * 0.12], [w * 0.575, h * 0.19], [w * 0.825, h * 0.24]];
    const stepW = w * 0.115;

    return (pen, time) => {
      const { ink, ctx } = pen;
      const t = time % LOOP;
      const intro = during(0, 1.2, time);
      const fade = during(LOOP, LOOP - 0.6, t);
      const sweep = lerp(-1, CARS + 1, during(0.3, 4.2, t));

      for (const side of [-1, 1]) {
        pen.line([[near.x, near.y + side * h * 0.23], [lerp(near.x, far.x + w * 0.05, intro), lerp(near.y, far.y, intro) + side * h * 0.07]], ink.quiet, { alpha: 0.5 });
      }
      slots.forEach(({ x, y, size }, i) => {
        const place = order.indexOf(i);
        const read = CARS - 1 - i;
        const on = Math.exp(-((sweep - read) ** 2) * 0.7);
        const done = during(read, read + 1, sweep) * fade;
        const len = w * 0.03 * size;
        const tall = h * 0.055 * size;
        // The painted box each car stops in.
        pen.line([[x - len, y - tall], [x, y - tall], [x, y + tall], [x - len, y + tall]], on > 0.3 ? ink.hot : ink.soft, { width: 1 + on, alpha: (0.45 + on * 0.55) * intro });
        const bar = h * 0.17 * size * score[i] * done;
        pen.bar(x - len * 0.72, y - tall * 0.2 - bar, len * 0.42, bar, place < 3 ? ink.accent : ink.quiet, place < 3 ? 0.95 : 0.5);
        if (size > 0.62) pen.label(String(i + 1), [x - len * 0.5, y + tall + 8], { align: 'center', size: 9, alpha: 0.8 * intro });

        if (place < 3) {
          const [sx, sy] = steps[place];
          const rise = during(4.4 + place * 0.25, 5.4 + place * 0.25, t);
          const from: Vec = [x - len * 0.5, y - tall * 0.2 - bar];
          const at: Vec = [lerp(from[0], sx, rise), lerp(from[1], sy - 9, rise) - Math.sin(rise * Math.PI) * h * 0.1];
          pen.glow(at, 24, during(4.3, 4.6, t) * fade * 0.5, ink.accent);
          pen.dot(at, 4.5, place ? ink.accent : ink.hot, during(4.2, 4.5, t) * fade);
        }
      });
      steps.forEach(([x, y], i) => {
        const up = during(4.6 + i * 0.25, 5.3 + i * 0.25, t) * fade;
        const foot = h * 0.36;
        pen.plate(x - stepW / 2, y, stepW, foot - y, { stroke: ink.soft, alpha: (0.35 + up * 0.55) * intro, fill: ink.accent, fillAlpha: 0.05 + up * 0.13, cut: 6 });
        ctx.save();
        pen.label(String(i + 1), [x, y + (foot - y) * 0.5], { align: 'center', size: Math.max(14, h * 0.075), weight: 500, color: up > 0.5 ? ink.text : ink.quiet });
        ctx.restore();
      });
    };
  },
};
