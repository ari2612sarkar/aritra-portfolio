import { during, lerp, seeded, TAU, type Drawing, type Vec } from '@/instruments/pen';

const LOOP = 7.5;
const TOPICS = 7;
const KEPT = 8;
/** Where each visitor's question lands. The last one is far from every passage, so it is declined. */
const QUESTIONS = [
  { topic: 1, away: 0.1 },
  { topic: 4, away: 0.12 },
  { topic: 6, away: 1.5 },
];

/** Passages as a slowly turning cloud. A question gathers its nearest, a second model reorders them, and weak evidence ends in a refusal. */
export const ragent: Drawing = {
  poster: 5.2,
  layout(w, h) {
    const random = seeded(19);
    const wide = w > 520;
    const cloud = wide ? { x: w * 0.36, y: h * 0.5, r: Math.min(w * 0.33, h * 0.46) } : { x: w * 0.5, y: h * 0.33, r: Math.min(w * 0.4, h * 0.27) };
    const list = wide ? { x: w * 0.74, y: h * 0.2, w: w * 0.2, step: h * 0.062 } : { x: w * 0.1, y: h * 0.67, w: w * 0.8, step: h * 0.024 };
    const centres = Array.from({ length: TOPICS }, (_, k) => {
      const y = 1 - (2 * (k + 0.5)) / TOPICS;
      const a = k * 2.399;
      const q = Math.sqrt(1 - y * y);
      return [Math.cos(a) * q * 0.72, y * 0.72, Math.sin(a) * q * 0.72];
    });
    const points = Array.from({ length: wide ? 520 : 300 }, (_, i) => {
      const c = centres[i % TOPICS];
      const spread = () => (random() + random() + random() - 1.5) * 0.3;
      return [c[0] + spread(), c[1] + spread(), c[2] + spread()];
    });
    const asked = QUESTIONS.map(({ topic, away }) => {
      const q = centres[topic].map((v, i) => (away > 1 ? v * away * (i === 1 ? 0.9 : 1.05) : v + away * (i - 1)));
      const near = points
        .map((p, i) => ({ i, d: Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, KEPT);
      // The second model's order: mostly agrees, and moves a few a long way.
      const order = near.map((_, i) => i).sort((a, b) => ((a * 5 + 3) % KEPT) * 0.6 + a * 0.4 - (((b * 5 + 3) % KEPT) * 0.6 + b * 0.4));
      return { q, near, rank: near.map((_, i) => order.indexOf(i)), found: away < 1 };
    });
    const project = (p: number[], yaw: number, tip: number): readonly [number, number, number] => {
      const x = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw);
      const z = p[2] * Math.cos(yaw) - p[0] * Math.sin(yaw);
      const y = p[1] * Math.cos(tip) - z * Math.sin(tip);
      const d = z * Math.cos(tip) + p[1] * Math.sin(tip);
      const k = 1 / (1 - d * 0.28);
      return [cloud.x + x * cloud.r * k, cloud.y - y * cloud.r * k, d];
    };

    return (pen, time, hover) => {
      const { ink } = pen;
      const round = Math.floor(time / LOOP) % QUESTIONS.length;
      const t = time % LOOP;
      const { q, near, rank, found } = asked[round];
      const yaw = time * 0.09 + (hover.x - 0.5) * hover.on * 0.9;
      const tip = 0.28 + (hover.y - 0.5) * hover.on * 0.6;
      const intro = during(0, 1.4, time);
      const fade = during(LOOP, LOOP - 0.6, t);
      const at = project(q, yaw, tip);
      const spot: Vec = [at[0], at[1]];

      for (const [i, p] of points.entries()) {
        const [x, y, d] = project(p, yaw, tip);
        const depth = (d + 1.1) / 2.2;
        pen.dot([lerp(cloud.x, x, intro), lerp(cloud.y, y, intro)], 0.7 + depth * 1.3, i % 9 ? ink.soft : ink.accent, 0.16 + depth * 0.5);
      }

      const reach = during(0.6, 1.7, t);
      const last = near[KEPT - 1].d * cloud.r;
      pen.glow(spot, 42, during(0.1, 0.5, t) * fade * 0.4);
      pen.ring(spot, last * reach, ink.accent, { alpha: (0.75 - reach * 0.35) * fade * during(0.5, 0.7, t), dash: [3, 5], offset: -time * 9 });
      pen.dot(spot, 4.5 * during(0.1, 0.5, t), ink.hot, fade);
      pen.ring(spot, 9, ink.accent, { alpha: during(0.1, 0.5, t) * fade, width: 1.5 });
      pen.label('query', [spot[0], spot[1] - 20], { align: 'center', color: ink.soft, alpha: during(0.2, 0.6, t) * fade });

      const sort = during(3.1, 4.2, t);
      const decide = during(4.6, 5.1, t);
      near.forEach((n, i) => {
        const [x, y] = project(points[n.i], yaw, tip);
        const hit = during(0.7 + (i / KEPT) * 0.9, 1 + (i / KEPT) * 0.9, t) * fade;
        pen.line([spot, [lerp(spot[0], x, hit), lerp(spot[1], y, hit)]], ink.warm, { alpha: hit * 0.55 });
        pen.dot([x, y], 3.2, ink.warm, hit);
        // The same passages as a list, with bars for how well the second model thinks they fit.
        const out = during(2 + i * 0.05, 2.7 + i * 0.05, t) * fade;
        const place = list.y + lerp(i, rank[i], sort) * list.step + list.step / 2;
        const fit = found ? 0.96 - rank[i] * 0.105 : 0.26 - rank[i] * 0.02;
        const length = list.w * lerp(0.55, fit, sort);
        const kept = found && rank[i] < 3;
        const moving = Math.sin(sort * Math.PI);
        pen.line([[x, y], [list.x, place]], ink.quiet, { alpha: out * (1 - sort) * 0.35 });
        pen.bar(list.x, place - 2.5, list.w * out, 5, ink.quiet, 0.14);
        pen.bar(list.x, place - 2.5, length * out, 5, kept ? ink.accent : ink.soft, lerp(0.7, kept ? 1 : 0.34, decide) + moving * 0.2);
        pen.dot([list.x + length * out, place], 2 + moving * 1.4, ink.hot, out * (kept ? 1 : 0.6));
      });
      const top = list.y - (wide ? 18 : 13);
      pen.label(sort > 0.5 ? 'reranked' : 'nearest', [list.x, top], { alpha: during(2, 2.6, t) * fade });
      const bottom = list.y + KEPT * list.step;
      const limit = list.x + list.w * 0.42;
      pen.line([[limit, list.y - 6], [limit, lerp(list.y, bottom + 4, during(3.8, 4.5, t))]], ink.text, { alpha: during(3.8, 4.2, t) * fade * 0.6, dash: [2, 3] });

      const y = bottom + (wide ? 38 : 24);
      pen.plate(list.x, y - 15, list.w, 30, { stroke: found ? ink.accent : ink.quiet, alpha: decide * fade, dash: found ? undefined : [3, 4], fill: found ? ink.accent : undefined, fillAlpha: 0.12 * decide * fade, cut: 7 });
      pen.label(found ? 'answer, cited' : 'not in the documents', [list.x + list.w / 2, y], { align: 'center', color: found ? ink.text : ink.soft, alpha: decide * fade, size: wide && w < 700 ? 10 : 11 });
      pen.glow([list.x + list.w / 2, y], list.w * 0.6, found ? decide * fade * 0.16 : 0);
      pen.ring([cloud.x, cloud.y], cloud.r * 1.08, ink.quiet, { alpha: 0.28 * intro, from: time * 0.05, to: time * 0.05 + TAU * 0.3 });
    };
  },
};
