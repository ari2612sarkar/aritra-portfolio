import { clamp01, during, lerp, seeded, type Drawing } from '@/instruments/pen';

const LANES = 4;
/** Seconds of history across the drawing. */
const SPAN = 9;
const PERIOD = 36;
const TIERS = [
  { name: 'NORMAL', upTo: 0.58 },
  { name: 'THROTTLING', upTo: 0.8 },
  { name: 'SHEDDING', upTo: 1 },
];

type Job = { lane: number; asked: number; start: number; first: number; end: number; pace: number };

/** A running schedule: each request waits, takes its first token after a gap, then streams evenly, while memory follows underneath. */
export const inference: Drawing = {
  poster: 20.5,
  layout(w, h) {
    const random = seeded(5);
    const wide = w > 480;
    const jobs: Job[] = [];
    for (let lane = 0; lane < LANES; lane++) {
      let at = lane * 0.7;
      while (at < PERIOD - 3) {
        const start = at;
        const first = start + 0.35 + random() * 0.5;
        // Short jobs come in runs, long ones follow, as shortest-first gives.
        const long = random() > 0.62 ? 2.4 + random() * 2.2 : 0.7 + random() * 1.1;
        const end = Math.min(first + long, PERIOD - 0.6);
        jobs.push({ lane, asked: start - 0.35 - random() * 1.1, start, first, end, pace: 0.085 + random() * 0.07 });
        at = end + 0.3 + random() * 1.3;
      }
    }
    const memory = (time: number) => {
      const s = ((time % PERIOD) + PERIOD) % PERIOD;
      // Each running request holds more memory the further it has written.
      const used = jobs.reduce((sum, j) => sum + (s >= j.start && s < j.end + 0.25 ? 0.095 + 0.045 * Math.min(2.6, s - j.start) : 0), 0);
      return clamp01(0.1 + used);
    };
    const queue = { x: w * 0.06, w: w * (wide ? 0.17 : 0.2) };
    const chart = { x: w * (wide ? 0.29 : 0.33), y: h * 0.12, h: h * 0.42 };
    const right = w * 0.945;
    const lane = chart.h / LANES;
    const gauge = { y: h * 0.64, h: h * 0.27 };
    const waiting = Array.from({ length: 9 }, () => random());

    return (pen, time, hover) => {
      const { ink } = pen;
      const intro = during(0, 1.2, time);
      const now = time + SPAN;
      const xOf = (at: number) => lerp(chart.x, right, (at - (now - SPAN)) / SPAN);
      const picked = hover.on * during(chart.x / w - 0.02, chart.x / w, hover.x);
      const cursor = lerp(right, clamp01((hover.x * w - chart.x) / (right - chart.x)) * (right - chart.x) + chart.x, picked);

      for (let i = 0; i <= LANES; i++) pen.line([[chart.x, chart.y + i * lane], [lerp(chart.x, right, intro), chart.y + i * lane]], ink.quiet, { alpha: 0.28 });
      const shift = Math.floor((now - SPAN) / PERIOD) * PERIOD;
      for (const base of [shift, shift + PERIOD]) {
        for (const j of jobs) {
          const [a, b, c, d] = [j.asked, j.start, j.first, j.end].map((v) => xOf(v + base));
          if (d < chart.x || a > right) continue;
          const y = chart.y + (j.lane + 0.5) * lane;
          const cut = (x: number) => Math.min(right, Math.max(chart.x, x));
          // Waiting, reading the prompt, then one mark for each token.
          pen.line([[cut(a), y], [cut(b), y]], ink.quiet, { alpha: 0.7, dash: [2, 3] });
          pen.bar(cut(b), y - lane * 0.24, cut(c) - cut(b), lane * 0.48, ink.warm, 0.32);
          for (let s = j.first; s < j.end; s += j.pace) {
            const x = xOf(s + base);
            if (x < chart.x || x > right) continue;
            const fresh = Math.exp(-(right - x) / 60);
            pen.bar(x, y - lane * 0.24, 1.6, lane * 0.48, fresh > 0.45 ? ink.hot : ink.accent, 0.62 + fresh * 0.38);
          }
          if (c > chart.x && c < right) {
            pen.line([[c, y - lane * 0.36], [c, y + lane * 0.36]], ink.text, { width: 1.5 });
            if (wide && c - b > 34) pen.label('TTFT', [b + 3, y - lane * 0.36], { size: 9 });
          }
        }
      }

      // Memory, against the three tiers that decide whether the queue may move.
      const level = (v: number) => gauge.y + gauge.h * (1 - v);
      TIERS.forEach(({ name, upTo }, i) => {
        const from = i ? TIERS[i - 1].upTo : 0;
        const live = memory(now);
        const on = live > from && live <= upTo;
        pen.bar(chart.x, level(upTo), (right - chart.x) * intro, level(from) - level(upTo), i === 2 ? ink.accent : ink.quiet, on ? 0.13 : 0.035);
        pen.line([[chart.x, level(upTo)], [lerp(chart.x, right, intro), level(upTo)]], ink.quiet, { alpha: 0.4, dash: [2, 4] });
        pen.label(name, [chart.x - 10, (level(upTo) + level(from)) / 2], { align: 'right', size: wide ? 10 : 8.5, color: on ? ink.text : ink.quiet, alpha: on ? 1 : 0.7 });
      });
      const N = wide ? 120 : 70;
      const curve = Array.from({ length: N + 1 }, (_, i) => {
        // Averaged a little, as a sampled meter would show it.
        const at = now - SPAN + (i / N) * SPAN;
        const v = (memory(at - 0.15) + memory(at) + memory(at - 0.3)) / 3;
        return [lerp(chart.x, right, i / N), level(v)] as const;
      });
      pen.line(curve, ink.accent, { width: 1.8 });
      const end = curve[N];
      pen.glow(end, 22, 0.5, ink.accent);
      pen.dot(end, 3.2, ink.hot);
      pen.line([[cursor, chart.y - 6], [cursor, gauge.y + gauge.h]], ink.text, { alpha: 0.35 + picked * 0.5 });
      if (picked > 0.5) {
        const [x, y] = curve[Math.round(clamp01((cursor - chart.x) / (right - chart.x)) * N)];
        pen.ring([x, y], 5, ink.text, { width: 1.5, alpha: picked });
      }

      // The queue, shortest first. It holds still while the breaker is open.
      const closed = memory(now) > TIERS[1].upTo;
      const flowing = (time * 0.42) % 1;
      const count = waiting.length;
      const step = (chart.h + 4) / count;
      const sorted = Array.from({ length: count }, (_, i) => 0.16 + (i / count) * 0.78 + waiting[(i + Math.floor(time * 0.42)) % count] * 0.06);
      sorted.forEach((length, i) => {
        const y = chart.y + (i + 0.5 - (closed ? 0 : flowing * 0.9)) * step;
        const out = i === 0 && !closed ? 1 - flowing : 1;
        const x = queue.x + (i === 0 && !closed ? flowing * queue.w * 0.8 : 0);
        pen.bar(x, y - step * 0.22, queue.w * length * intro, step * 0.44, i === 0 ? ink.accent : ink.soft, (i === 0 ? 0.95 : 0.55 - i * 0.03) * out);
      });
      pen.label('queue', [queue.x, chart.y - 14]);
      if (closed) pen.label('waiting', [queue.x + queue.w, chart.y - 14], { align: 'right', color: ink.accent, size: 10 });
      if (wide) pen.label('tokens', [chart.x, chart.y - 14]);
      pen.label('VRAM', [queue.x, gauge.y - 12]);
    };
  },
};
