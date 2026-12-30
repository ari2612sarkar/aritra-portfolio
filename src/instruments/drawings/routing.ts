import { clamp01, during, lerp, seeded, type Drawing, type Vec } from '@/instruments/pen';

const LOOP = 14;
const HOURS = 48;
/** Hours the drive takes in this drawing, so the forecast is read where the truck will be, not where it is. */
const DRIVE = 30;

/** Contour lines through a height field, by marching squares, kept as one path per level. */
function contours(w: number, h: number, height: (x: number, y: number) => number, levels: number[]) {
  const size = Math.max(9, w / 110);
  const [nx, ny] = [Math.ceil(w / size), Math.ceil(h / size)];
  const grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => height((i * size) / w, (j * size) / h)));
  return levels.map((level) => {
    const path = new Path2D();
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const [a, b, c, d] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        const cross: Vec[] = [];
        const edge = (p: number, q: number, x0: number, y0: number, x1: number, y1: number) => {
          if (p > level === q > level) return;
          const s = (level - p) / (q - p);
          cross.push([lerp(x0, x1, s) * size, lerp(y0, y1, s) * size]);
        };
        edge(a, b, i, j, i + 1, j);
        edge(b, c, i + 1, j, i + 1, j + 1);
        edge(c, d, i + 1, j + 1, i, j + 1);
        edge(d, a, i, j + 1, i, j);
        for (let k = 0; k + 1 < cross.length; k += 2) {
          path.moveTo(cross[k][0], cross[k][1]);
          path.lineTo(cross[k + 1][0], cross[k + 1][1]);
        }
      }
    }
    return path;
  });
}

/** Three routes over a map while weather crosses it. Risk is read at the hour the truck reaches each point, and the least exposed route leads. */
export const routing: Drawing = {
  poster: 7.4,
  layout(w, h) {
    const random = seeded(11);
    const wide = w > 640;
    const hills = Array.from({ length: 11 }, () => [random() * 1.1 - 0.05, random() * 1.1 - 0.05, 0.1 + random() * 0.17, random() * 1.2 - 0.35]);
    const height = (x: number, y: number) => hills.reduce((sum, [hx, hy, r, a]) => sum + a * Math.exp(-(((x - hx) * (w / h)) ** 2 + (y - hy) ** 2) / (2 * r * r)), 0);
    const levels = Array.from({ length: 12 }, (_, i) => -0.3 + i * 0.12);
    const lines = contours(w, h, height, levels);

    // Copy sits over the left of the map on wide screens, so the journey starts to its right.
    const [a, b]: Vec[] = wide ? [[0.44, 0.74], [0.94, 0.2]] : [[0.1, 0.72], [0.9, 0.17]];
    const via = wide
      ? [[[0.47, 0.42], [0.62, 0.14], [0.8, 0.1]], [[0.56, 0.6], [0.66, 0.5], [0.8, 0.42]], [[0.6, 0.86], [0.8, 0.82], [0.95, 0.52]]]
      : [[[0.13, 0.42], [0.36, 0.16], [0.66, 0.1]], [[0.32, 0.58], [0.5, 0.47], [0.7, 0.4]], [[0.36, 0.86], [0.72, 0.8], [0.93, 0.5]]];
    const SAMPLES = 72;
    const routes = via.map((points) => {
      const all = [a, ...points, b] as Vec[];
      const at = (t: number): Vec => {
        // Catmull-Rom through the points, with a little wander so it reads as a road.
        const s = t * (all.length - 1);
        const i = Math.min(all.length - 2, Math.floor(s));
        const u = s - i;
        const [p0, p1, p2, p3] = [all[Math.max(0, i - 1)], all[i], all[i + 1], all[Math.min(all.length - 1, i + 2)]];
        const f = (k: 0 | 1) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u ** 3);
        const wander = Math.sin(t * 34) * 0.006 * Math.sin(t * Math.PI);
        return [(f(0) + wander) * w, (f(1) - wander * 1.6) * h];
      };
      return Array.from({ length: SAMPLES + 1 }, (_, i) => at(i / SAMPLES));
    });
    /** Weather cells: where they start, how they move over 48 hours, and how wide they are. */
    const cells = wide
      ? [{ x: 0.46, y: 0.02, dx: 0.42, dy: 0.24, r: 0.24 }, { x: 0.98, y: 0.52, dx: -0.36, dy: 0.02, r: 0.2 }]
      : [{ x: 0.02, y: 0.06, dx: 0.72, dy: 0.2, r: 0.2 }, { x: 1.02, y: 0.46, dx: -0.6, dy: 0.04, r: 0.17 }];
    const cellAt = (c: (typeof cells)[number], hour: number): Vec => [(c.x + c.dx * (hour / HOURS)) * w, (c.y + c.dy * (hour / HOURS)) * h];
    const risk = ([x, y]: Vec, hour: number) =>
      clamp01(cells.reduce((sum, c) => {
        const [cx, cy] = cellAt(c, hour);
        return sum + Math.exp(-(((x - cx) ** 2 + (y - cy) ** 2) / (c.r * h) ** 2) * 1.5);
      }, 0));
    // Each route's risk, read at the hour the truck gets there.
    const risks = routes.map((r) => r.map((p, i) => risk(p, (i / SAMPLES) * DRIVE)));
    const totals = risks.map((r) => r.reduce((s, v) => s + (v > 0.42 ? v : 0), 0));
    const best = totals.indexOf(Math.min(...totals));
    const scale = wide ? { x: w * 0.44, w: w * 0.5, y: h * 0.91 } : { x: w * 0.08, w: w * 0.84, y: h * 0.93 };

    return (pen, time, hover) => {
      const { ink, ctx } = pen;
      const t = (time - 1.4) % LOOP;
      const intro = during(0, 1.6, time);
      // The pointer takes over the clock, as the slider does in the project itself.
      const played = time < 1.4 ? 0 : during(0.4, LOOP - 2, t) * HOURS;
      const hour = lerp(played, clamp01((hover.x * w - scale.x) / scale.w) * HOURS, hover.on);

      ctx.setLineDash([]);
      lines.forEach((path, i) => {
        ctx.globalAlpha = (i % 4 === 0 ? 0.42 : 0.2) * during(i / 18, i / 18 + 0.4, intro);
        ctx.strokeStyle = ink.quiet;
        ctx.lineWidth = i % 4 === 0 ? 1.1 : 0.8;
        ctx.stroke(path);
      });

      for (const [k, c] of cells.entries()) {
        const at = cellAt(c, hour);
        const r = c.r * h;
        pen.glow(at, r * 1.5, 0.24 * intro);
        // Rain as short falling strokes, denser towards the middle.
        const drops = wide ? 90 : 56;
        for (let i = 0; i < drops; i++) {
          const angle = i * 2.399;
          const far = Math.sqrt((i + 0.5) / drops);
          const x = at[0] + Math.cos(angle) * far * r;
          const y = at[1] + Math.sin(angle) * far * r * 0.8;
          const fall = (time * 1.1 + i * 0.37) % 1;
          pen.line([[x - fall * 5, y + fall * 12], [x - fall * 5 - 2.6, y + fall * 12 + 6.5]], ink.warm, { width: 1.2, alpha: (1 - far) * 0.95 * Math.sin(fall * Math.PI) * intro });
        }
        for (let i = 1; i <= 3; i++) {
          pen.ring(at, (r * i) / 3 + Math.sin(time * 0.8 + i + k) * 2, ink.warm, { alpha: (0.5 - i * 0.12) * intro, dash: [5, 6], offset: time * 6 * (k ? 1 : -1) });
        }
      }

      const drive = clamp01(hour / DRIVE);
      const chosen = during(0.25, 0.7, intro);
      routes.forEach((points, r) => {
        const lead = r === best;
        const shown = Math.max(2, Math.floor((SAMPLES + 1) * during(0.2 + r * 0.12, 0.75 + r * 0.12, intro)));
        pen.line(points.slice(0, shown), ink.ground, { width: lead ? 8 : 6, alpha: 0.9 });
        pen.line(points.slice(0, shown), lead ? ink.accent : ink.soft, { width: lead ? 3 : 1.6, alpha: lead ? 1 : 0.6, dash: lead ? undefined : [7, 5] });
        for (let i = 6; i < shown; i += 8) {
          const v = risks[r][i];
          const near = Math.exp(-((i / SAMPLES - drive) ** 2) * 240);
          pen.dot(points[i], 3.6 + v * 2 + near * 2, ink.ground);
          pen.ring(points[i], 3 + v * 2 + near * 2, v > 0.42 ? ink.warm : lead ? ink.accent : ink.soft, { width: 1.4, alpha: 0.9 });
          if (v > 0.42) pen.dot(points[i], 1.6 + v * 2, ink.hot, 0.95);
        }
      });

      const place = routes[best][Math.round(drive * SAMPLES)];
      pen.glow(place, 30, 0.5 * chosen, ink.accent);
      pen.dot(place, 6, ink.accent, chosen);
      pen.dot(place, 2.6, ink.hot, chosen);
      for (const [at, name, up, side] of [[routes[0][0], 'origin', 20, 'left'], [routes[0][SAMPLES], 'destination', -20, 'right']] as const) {
        pen.dot(at, 7, ink.ground);
        pen.ring(at, 7, ink.text, { width: 1.6, alpha: intro });
        pen.dot(at, 2.4, ink.text, intro);
        pen.label(name, [at[0] + (side === 'left' ? -8 : 8), at[1] + up], { align: side, color: ink.soft, alpha: intro });
      }

      // The 48 hour forecast scale.
      const { x, y, w: sw } = scale;
      for (let i = 0; i <= HOURS; i += wide ? 1 : 2) {
        const tall = i % 12 === 0;
        pen.line([[x + (i / HOURS) * sw, y], [x + (i / HOURS) * sw, y - (tall ? 9 : 4)]], ink.soft, { alpha: (tall ? 0.8 : 0.35) * intro });
        if (tall) pen.label(`+${i} h`, [x + (i / HOURS) * sw, y + 12], { align: 'center', size: 10 });
      }
      const now = x + (hour / HOURS) * sw;
      pen.line([[x, y], [now, y]], ink.accent, { width: 2 });
      pen.line([[now, y + 3], [now, y - 14]], ink.accent, { width: 2 });
    };
  },
};
