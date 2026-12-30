import { during, lerp, seeded, type Drawing, type Vec } from '@/instruments/pen';

/** Payment attempts meet a bank. A failed one may come back and succeed: a failure to the bank, a success to the customer. */
export const paypulse: Drawing = {
  poster: 9,
  layout(w, h) {
    const random = seeded(23);
    const wide = w > 520;
    const start = w * 0.05;
    const gate = w * 0.5;
    const end = w * 0.95;
    const mid = h * 0.42;
    const flows = Array.from({ length: wide ? 34 : 20 }, () => {
      const roll = random();
      return { lane: (random() - 0.5) * h * 0.3, delay: random(), fate: roll < 0.66 ? 'paid' : roll < 0.86 ? 'retried' : 'lost' };
    });
    const CYCLE = 9;

    return (pen, time) => {
      const { ink } = pen;
      const intro = during(0, 1.1, time);
      pen.line([[start, mid], [lerp(start, end, intro), mid]], ink.quiet, { alpha: 0.18 });
      pen.line([[gate, mid - h * 0.24], [gate, mid + h * 0.24]], ink.text, { width: 1.5, alpha: 0.75 * intro });
      pen.label('bank', [gate, mid - h * 0.24 - 12], { align: 'center' });
      const loopTop = mid + h * 0.32;

      for (const f of flows) {
        const t = ((time / CYCLE + f.delay) % 1) * CYCLE;
        const y = mid + f.lane;
        const enter: Vec = [start, y];
        const at: Vec = [gate, y];
        const near = during(0, 0.25, t);
        const draw = (p: Vec, prev: Vec, color: string, alpha: number) => {
          pen.line([prev, p], color, { width: 1.6, alpha: alpha * 0.5 });
          pen.dot(p, 2.5, color, alpha);
        };
        const along = (a: Vec, b: Vec, s: number, color: string, alpha: number) =>
          draw([lerp(a[0], b[0], s), lerp(a[1], b[1], s)], [lerp(a[0], b[0], Math.max(0, s - 0.06)), lerp(a[1], b[1], Math.max(0, s - 0.06))], color, alpha);
        if (t < 2.4) along(enter, at, t / 2.4, ink.soft, near * 0.85);
        else if (f.fate === 'paid') {
          if (t < 4.8) along(at, [end, y], (t - 2.4) / 2.4, ink.accent, during(4.8, 4.4, t));
        } else {
          pen.ring(at, 3 + (t - 2.4) * 16, ink.warm, { alpha: during(3.1, 2.4, t), width: 1.4 });
          if (f.fate === 'lost') along(at, [gate - w * 0.03, y + h * 0.2], Math.min(1, (t - 2.4) / 1.2), ink.quiet, during(3.6, 2.8, t) * 0.8);
          else if (t < 5) {
            // Round again, below the first line.
            const s = (t - 2.4) / 2.6;
            const orbit = (u: number): Vec => {
              const a = u * Math.PI * 2;
              return [gate - w * 0.02 - w * 0.12 * Math.sin(a / 2) ** 2 + Math.sin(a) * w * 0.03, y + (loopTop - y) * Math.sin(a / 2) ** 2];
            };
            draw(orbit(s), orbit(Math.max(0, s - 0.03)), ink.warm, 1);
          } else if (t < 7.4) along(at, [end, y], (t - 5) / 2.4, ink.accent, during(7.4, 7, t));
        }
      }
      pen.label('retry', [gate - w * 0.13, loopTop + 14], { align: 'center', color: ink.soft });

      // What each side counts.
      const base = h * 0.9;
      pen.label(wide ? 'attempt: the bank’s view' : 'attempts', [start, base], { size: wide ? 11 : 10 });
      pen.label(wide ? 'intent: the customer’s view' : 'payments meant', [end, base], { align: 'right', color: ink.soft, size: wide ? 11 : 10 });
    };
  },
};
