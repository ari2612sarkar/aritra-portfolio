import { during, flow, lerp, mixVec, seeded, type Drawing, type Vec } from '@/instruments/pen';

const LOOP = 11;
const SCAN = 4.2;
/** Lines the agents quote: row on the page, which agent reads it, and the rule it feeds (-1: not found on its page). */
const QUOTES = [
  { row: 4, agent: 0, rule: 0 },
  { row: 9, agent: 1, rule: 3 },
  { row: 14, agent: 0, rule: 1 },
  { row: 19, agent: 1, rule: -1 },
  { row: 24, agent: 0, rule: 2 },
];
const AGENTS = ['Eligibility agent', 'Risk agent'];
const RULES = ['min_avg_turnover', 'similar_work', 'requires_cert', 'risk clauses'];
const ROWS = 28;

/** A page is scanned, two agents quote lines from it, code finds each quote on the page again, and rules read only what was found. */
export const tenderlens: Drawing = {
  poster: 8.6,
  layout(w, h) {
    const wide = w > 640;
    const random = seeded(7);
    const lines = Array.from({ length: ROWS }, (_, i) => ({
      length: i % 7 === 6 ? 0.3 + random() * 0.3 : 0.72 + random() * 0.28,
      heading: i % 7 === 0,
    }));

    const page = wide ? { x: w * 0.06, y: h * 0.12, h: h * 0.8 } : { x: w * 0.07, y: h * 0.07, h: h * 0.5 };
    const pw = Math.min(page.h * 0.7, w * (wide ? 0.29 : 0.42));
    const row = (i: number) => page.y + page.h * (0.085 + (i / ROWS) * 0.86);
    const agents: Vec[] = wide
      ? [[w * 0.47, h * 0.3], [w * 0.47, h * 0.7]]
      : [[w * 0.76, h * 0.17], [w * 0.76, h * 0.42]];
    const gate = wide ? { x: w * 0.64, y0: h * 0.16, y1: h * 0.84 } : { x: w * 0.9, y0: 0, y1: 0 };
    const gateAt = (a: number): Vec => (wide ? [gate.x, lerp(gate.y0, gate.y1, 0.3 + a * 0.4)] : [w * (0.36 + a * 0.36), h * 0.635]);
    const panel = wide ? { x: w * 0.725, y: h * 0.24, w: w * 0.225, row: h * 0.115 } : { x: w * 0.07, y: h * 0.7, w: w * 0.86, row: h * 0.053 };
    const ruleAt = (r: number): Vec => (r < 0 ? [panel.x, panel.y + panel.row * 4.55] : [panel.x, panel.y + panel.row * (r + 0.5)]);
    const upright = !wide;

    return (pen, time, hover) => {
      const { ink, ctx } = pen;
      const t = time % LOOP;
      const fade = during(LOOP, LOOP - 0.7, t);
      const intro = during(0, 1.1, time);
      const lean = (hover.x - 0.5) * hover.on * 6;

      // Sheets behind, then the page being read.
      for (let i = 3; i > 0; i--) {
        const off = i * (wide ? 13 : 7) * intro;
        pen.plate(page.x + off + lean * i * 0.4, page.y - off * 0.55, pw, page.h, { stroke: ink.quiet, alpha: 0.42 - i * 0.1, fill: ink.raised, fillAlpha: 0.9 });
      }
      pen.plate(page.x, page.y, pw, page.h, { stroke: ink.soft, alpha: 0.7, fill: ink.raised });
      const scan = lerp(-0.04, 1.04, during(0, SCAN, t));
      const scanY = page.y + page.h * scan;
      const left = page.x + pw * 0.1;
      const width = pw * 0.8;
      lines.forEach((l, i) => {
        const near = Math.exp(-(((row(i) - scanY) / (page.h * 0.045)) ** 2)) * (t < SCAN ? 1 : 0);
        pen.bar(left, row(i), width * l.length * intro, l.heading ? 3 : 1.6, near > 0.3 ? ink.warm : ink.soft, (l.heading ? 0.55 : 0.24) + near * 0.6);
      });
      if (scan > 0 && scan < 1) {
        const light = ctx.createLinearGradient(0, scanY - page.h * 0.13, 0, scanY);
        light.addColorStop(0, `${ink.accent}00`);
        light.addColorStop(1, ink.accent);
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = light;
        ctx.fillRect(page.x, Math.max(page.y, scanY - page.h * 0.13), pw, Math.min(page.h * 0.13, scanY - page.y));
        pen.line([[page.x - 8, scanY], [page.x + pw + 8, scanY]], ink.accent, { width: 1.5 });
      }

      // The gate where code looks each quote up again.
      if (wide) {
        pen.line([[gate.x, gate.y0], [gate.x, lerp(gate.y0, gate.y1, intro)]], ink.quiet, { alpha: 0.6, dash: [2, 5] });
        pen.label('verify quote on cited page', [gate.x, gate.y0 - 16], { align: 'center' });
        pen.label('rules', [panel.x, panel.y - 16]);
      } else pen.label('verify', [w * 0.07, h * 0.635], { size: 10 });

      const heat = [0, 0];
      const found = [0, 0, 0, 0];
      let lost = 0;
      QUOTES.forEach((q) => {
        const read = SCAN * (0.12 + ((q.row + 1.5) / ROWS) * 0.76);
        const from: Vec = [left + width * lines[q.row].length, row(q.row) + 1];
        const agent = agents[q.agent];
        const check = gateAt(q.agent);
        const end = ruleAt(q.rule);
        const toAgent = flow(from, agent);
        const toGate = flow(agent, check, upright);
        const toRule = flow(check, end, upright);
        const [a, b, c] = [read + 0.95, read + 2, read + 2.9];
        const mark = during(read, read + 0.3, t) * fade;
        const good = q.rule >= 0;
        pen.bar(left - 3, row(q.row) - 3.5, (width * lines[q.row].length + 6) * mark, 9, ink.accent, 0.2);
        pen.bar(left, row(q.row), width * lines[q.row].length * mark, 1.8, ink.accent, 1);

        pen.trace(toAgent, ink.accent, { from: during(a + 0.2, a + 1.4, t), to: during(read, a, t), alpha: 0.7 * fade });
        pen.trace(toGate, ink.warm, { from: during(b + 0.1, b + 1.1, t), to: during(a + 0.2, b, t), alpha: 0.75 * fade });
        // Back to the page, to see whether the words are really there.
        const look = during(b, b + 0.55, t) * during(c + 0.5, c, t);
        if (wide) pen.trace((s) => mixVec(check, from, s), ink.hot, { to: during(b, b + 0.55, t), alpha: look * 0.6, dash: [2, 4] });
        pen.trace(toRule, good ? ink.warm : ink.quiet, { to: during(c, c + 0.7, t), alpha: (good ? 0.6 : 0.5) * fade, dash: good ? undefined : [3, 4] });

        const at =
          t < a ? toAgent(during(read, a, t)) : t < b ? toGate(during(a + 0.2, b, t)) : toRule(during(c, c + 0.7, t));
        const alive = during(read, read + 0.15, t) * during(c + 0.95, c + 0.7, t) * fade;
        pen.glow(at, 16, alive * 0.45);
        pen.dot(at, 3, t < c || good ? ink.hot : ink.quiet, alive);
        heat[q.agent] = Math.max(heat[q.agent], during(a - 0.15, a, t) * during(a + 0.9, a + 0.2, t));
        pen.ring(check, 7, good || t < c ? ink.warm : ink.quiet, { width: 1.5, alpha: during(b, b + 0.2, t) * during(c + 0.6, c + 0.1, t), to: Math.PI * 2 * during(b, c, t) });
        if (good) found[q.rule] = Math.max(found[q.rule], during(c + 0.55, c + 0.85, t) * fade);
        else lost = during(c + 0.55, c + 0.85, t) * fade;
      });

      agents.forEach((at, i) => {
        const r = wide ? 21 : 15;
        pen.glow(at, r * 2.6, 0.12 + heat[i] * 0.4);
        pen.dot(at, r, ink.ground, 1);
        pen.ring(at, r, ink.soft, { alpha: 0.8 * intro, width: 1.25 });
        pen.ring(at, r - 5, ink.accent, { width: 2, from: time * 1.4 + i, to: time * 1.4 + i + 1.4 + heat[i] * 3 });
        pen.dot(at, 3.5, heat[i] > 0.4 ? ink.hot : ink.accent, intro);
        pen.label(AGENTS[i], [at[0], at[1] + r + 15], { align: 'center', color: ink.soft, size: wide ? 11 : 10 });
      });

      RULES.forEach((name, r) => {
        const y = panel.y + panel.row * (r + 0.5);
        pen.line([[panel.x, y + panel.row / 2], [panel.x + panel.w * intro, y + panel.row / 2]], ink.quiet, { alpha: 0.35 });
        pen.dot([panel.x + 3, y], 3.2, ink.warm, found[r]);
        pen.ring([panel.x + 3, y], 3.2, ink.quiet, { alpha: 0.9 });
        pen.label(name, [panel.x + 16, y], { color: found[r] > 0.5 ? ink.text : ink.quiet, size: wide ? 11.5 : 11 });
        pen.bar(panel.x, y + panel.row / 2 - 1, panel.w * found[r], 2, ink.accent);
      });
      const y = ruleAt(-1)[1];
      pen.label('not found: check yourself', [panel.x + 16, y], { color: ink.quiet, alpha: 0.35 + lost * 0.65, size: wide ? 11 : 10.5 });
      pen.ring([panel.x + 3, y], 3.2, ink.quiet, { alpha: 0.35 + lost * 0.65, dash: [2, 2] });
    };
  },
};
