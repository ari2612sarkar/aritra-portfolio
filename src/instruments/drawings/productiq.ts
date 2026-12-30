import { during, flow, lerp, seeded, TAU, type Drawing, type Vec } from '@/instruments/pen';

const LOOP = 10;
const SPECIALISTS = ['SQL', 'Feedback', 'Experiment'];

/** A metric drops, an orchestrator sends three specialists, and their findings meet in a root cause and a decision. */
export const productiq: Drawing = {
  poster: 8.4,
  layout(w, h) {
    const wide = w > 560;
    const random = seeded(31);
    const N = 90;
    const dip = 10;
    const metric = Array.from({ length: N }, (_, i) => {
      const drop = i > dip ? Math.exp(-(((i - dip - 6) / 6) ** 2)) * 0.62 : 0;
      return 0.62 + Math.sin(i * 0.42) * 0.1 + Math.sin(i * 0.17 + 1) * 0.09 + (random() - 0.5) * 0.07 - drop;
    });
    const chart = { x: w * 0.06, y: h * 0.07, w: w * 0.88, h: h * 0.2 };
    const metricAt = (i: number): Vec => [chart.x + (i / (N - 1)) * chart.w, chart.y + (1 - metric[i]) * chart.h];
    const low = dip + 6;

    const hub: Vec = wide ? [w * 0.13, h * 0.64] : [w * 0.5, h * 0.4];
    const team: Vec[] = wide
      ? [[w * 0.36, h * 0.43], [w * 0.36, h * 0.64], [w * 0.36, h * 0.85]]
      : [[w * 0.18, h * 0.55], [w * 0.5, h * 0.55], [w * 0.82, h * 0.55]];
    const proof: Vec[] = wide
      ? team.map(([, y]) => [w * 0.575, y] as const)
      : team.map(([x]) => [x, h * 0.71] as const);
    const cause: Vec = wide ? [w * 0.78, h * 0.64] : [w * 0.33, h * 0.88];
    const decision: Vec = wide ? [w * 0.925, h * 0.64] : [w * 0.72, h * 0.88];
    const box = wide ? { w: w * 0.105, h: h * 0.115 } : { w: w * 0.22, h: h * 0.075 };
    const words = Array.from({ length: 16 }, () => [random(), random(), random()]);
    const up = !wide;

    return (pen, time, hover) => {
      const { ink, ctx } = pen;
      const t = time % LOOP;
      const intro = during(0, 1.2, time);
      const fade = during(LOOP, LOOP - 0.7, t);

      // The metric, with what was expected of it.
      const drawn = Math.floor(lerp(2, N, during(0, 1.5, t)));
      pen.line(Array.from({ length: N }, (_, i) => metricAt(i)).slice(0, drawn), ink.soft, { width: 1.5, alpha: 0.85 * fade });
      pen.line([[chart.x, chart.y + chart.h * 0.6], [chart.x + chart.w * intro, chart.y + chart.h * 0.6]], ink.quiet, { alpha: 0.45, dash: [2, 5] });
      const spot = metricAt(low);
      const seen = during(1.3, 1.8, t) * fade;
      pen.glow(spot, 46, seen * 0.45, ink.accent);
      pen.ring(spot, 9 + (1 - seen) * 22, ink.accent, { alpha: seen, width: 1.5 });
      pen.label('anomaly', [spot[0] + 18, spot[1] - 2], { color: ink.accent, alpha: seen });

      const drop = flow(spot, hub, true);
      pen.trace(drop, ink.accent, { to: during(1.8, 2.7, t), alpha: 0.6 * fade, steps: 40 });
      pen.dot(drop(during(1.8, 2.7, t)), 3, ink.hot, during(1.8, 1.9, t) * during(2.8, 2.7, t));

      const node = (at: Vec, name: string, on: number, r = 17, below = true) => {
        pen.glow(at, r * 2.8, on * 0.36);
        pen.dot(at, r, ink.ground);
        // Interlocking arcs rather than a plain circle: an agent is a loop that keeps running.
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * TAU + time * (0.35 + on * 1.3);
          pen.ring(at, r, on > 0.05 ? ink.accent : ink.quiet, { from: a, to: a + 1.5, width: 1.75, alpha: (0.6 + on * 0.4) * intro });
        }
        pen.dot(at, 3 + on * 2, on > 0.4 ? ink.hot : ink.soft, intro);
        pen.label(name, [at[0], at[1] + (below ? r + 14 : -r - 13)], { align: 'center', color: on > 0.3 ? ink.text : ink.quiet, size: wide ? 11 : 10 });
      };

      const results = [0, 0, 0];
      team.forEach((at, i) => {
        const go = 2.8 + i * 0.35;
        const out = flow(hub, at, up);
        const on = flow(at, proof[i], up);
        const back = flow([proof[i][0] + (up ? 0 : box.w / 2 + 6), proof[i][1] + (up ? box.h / 2 + 5 : 0)], cause, up);
        pen.trace(out, ink.quiet, { alpha: 0.35 * intro });
        pen.trace(out, ink.warm, { to: during(go, go + 0.7, t), alpha: 0.8 * fade });
        pen.trace(on, ink.warm, { to: during(go + 0.9, go + 1.5, t), alpha: 0.6 * fade });
        results[i] = during(go + 1.5, go + 2.5, t) * fade;
        pen.trace(back, ink.quiet, { alpha: 0.3 * intro });
        pen.trace(back, ink.warm, { to: during(go + 2.7, go + 3.5, t), alpha: 0.8 * fade });
        pen.dot(back(during(go + 2.7, go + 3.5, t)), 2.6, ink.hot, during(go + 2.7, go + 2.8, t) * during(go + 3.6, go + 3.5, t));
      });

      proof.forEach(([x, y], i) => {
        const r = results[i];
        const [bx, by] = [x - box.w / 2, y - box.h / 2];
        const aim = hover.on * during(0.35, 0.05, Math.hypot(hover.x - x / w, hover.y - y / h));
        pen.plate(bx, by, box.w, box.h, { stroke: r > 0.05 ? ink.warm : ink.quiet, alpha: 0.45 + r * 0.4 + aim * 0.3, fill: ink.ground, fillAlpha: 0.8, cut: 6 });
        if (i === 0) {
          // Rows from a query that cleared the validator.
          for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) {
            const lit = during((a + b * 4) / 13, (a + b * 4) / 13 + 0.1, r);
            pen.bar(bx + 8 + (a * (box.w - 14)) / 4, by + 9 + (b * (box.h - 14)) / 3, (box.w - 14) / 4 - 4, (box.h - 14) / 3 - 4, lit ? ink.accent : ink.quiet, 0.16 + lit * 0.6);
          }
        } else if (i === 1) {
          // Comments gathering into two groups.
          for (const [a, b, c] of words) {
            const side = c > 0.42 ? 0.7 : 0.26;
            pen.dot([bx + lerp(a, side + (a - 0.5) * 0.2, r) * box.w, by + lerp(b, 0.5 + (b - 0.5) * 0.5, r) * box.h], 2, c > 0.42 ? ink.accent : ink.soft, 0.4 + r * 0.6);
          }
        } else {
          // Two variants, and how far apart they are.
          [0, 1].forEach((k) => {
            const middle = lerp(0.5, k ? 0.66 : 0.36, r);
            pen.line(Array.from({ length: 30 }, (_, n) => {
              const u = n / 29;
              return [bx + 5 + u * (box.w - 10), by + box.h - 7 - Math.exp(-(((u - middle) / 0.13) ** 2)) * (box.h - 18)] as const;
            }), k ? ink.accent : ink.soft, { width: 1.4, alpha: 0.4 + r * 0.6 });
          });
        }
      });

      // The query has to pass here before it touches the database.
      const gate: Vec = [lerp(team[0][0], proof[0][0], 0.5), lerp(team[0][1], proof[0][1], wide ? 0.5 : 0.66)];
      const pass = during(3.6, 3.95, t) * fade;
      const half = wide ? 13 : 7;
      const tilt = pass * (Math.PI / 2);
      ctx.save();
      ctx.translate(...(gate as [number, number]));
      if (up) ctx.rotate(Math.PI / 2);
      for (const side of [-1, 1]) {
        const c = Math.cos(tilt) * half;
        pen.line([[0, side * half], [side * Math.sin(tilt) * half, side * (half - c)]], ink.text, { width: 2, alpha: 0.9 * intro });
      }
      ctx.restore();
      if (wide) pen.label('validator', [gate[0], gate[1] - half - 10], { align: 'center', size: 10 });

      node(hub, 'Orchestrator', during(2.6, 2.8, t) * during(4.6, 4, t), wide ? 21 : 17);
      team.forEach((at, i) => node(at, SPECIALISTS[i], during(3.4 + i * 0.35, 3.6 + i * 0.35, t) * during(6.4, 5.8, t), wide ? 16 : 14));
      const known = during(7, 7.4, t) * fade;
      const link = flow(cause, decision);
      pen.trace(link, ink.quiet, { alpha: 0.35 * intro });
      pen.trace(link, ink.accent, { to: during(7.5, 8.1, t), width: 2, alpha: fade });
      node(cause, 'Root cause', known, wide ? 19 : 16);
      node(decision, 'Decision', during(8, 8.4, t) * fade, wide ? 19 : 16);
    };
  },
};
