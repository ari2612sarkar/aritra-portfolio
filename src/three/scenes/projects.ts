import { CylinderGeometry, Mesh, Vector3, type Group } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bow, clamp01, damp, lerp, palette, seeded, smooth, traffic, type Kit } from '@/three/kit';
import type { Built } from '@/three/scenes';

const hexagon = (r: number, h: number) => new CylinderGeometry(r, r, h, 6);
const block = (kit: Kit, w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, kit.lite ? 2 : 4, r);
/** For parts too small for a finer bevel to show, drawn by the hundred. */
const chip = (w: number, h: number, d: number) => new RoundedBoxGeometry(w, h, d, 1, 0.02);
const facing = Math.PI / 2;

/** Two agents quote lines from a tender; code checks each quote before a rule reads it. */
export function tenderlens(kit: Kit, root: Group): Built {
  const LINES = 15;
  const CYCLE = 6.4;
  const quotes = [3, 8, 11];
  const random = seeded(11);
  const pages = kit.solids(block(kit, 2.5, 3.4, 0.04, 0.02), 4, { rim: palette.cyan, rimPower: 0.5 });
  const lines = kit.solids(block(kit, 1, 0.075, 0.03, 0.015), LINES, { rimPower: 0.25 });
  const width = Array.from({ length: LINES }, (_, i) => (i === 0 ? 1.1 : i % 5 === 4 ? 0.9 : 1.6 + random() * 0.45));
  const agents = kit.solids(hexagon(0.42, 0.3), 2, { rimPower: 0.9 });
  const checks = kit.solids(block(kit, 0.44, 0.44, 0.44, 0.08), quotes.length, { rim: palette.blue, rimPower: 0.8 });
  const verdict = new Mesh(block(kit, 0.95, 0.95, 0.95, 0.14), kit.glass({ rimPower: 0.9 }));
  const links = kit.links(quotes.length * 3 + 2);
  const run = traffic(kit, links, 14, 1.25, 0.1);
  const glows = kit.glows(3);
  root.add(pages, lines, agents, checks, verdict, links, run.mesh, glows);

  const left = -2.7;
  const y = (i: number) => 1.42 - i * 0.2;
  const agentAt = [new Vector3(0, 0.95, 0.2), new Vector3(0, -0.95, 0.2)];
  const checkAt = quotes.map((_, i) => new Vector3(1.55, 1.1 - i * 1.1, 0));
  const out = new Vector3(3.35, 0, 0);
  verdict.position.copy(out);
  for (let i = 0; i < 4; i++) pages.place(i, left - i * 0.1, i * 0.07, -i * 0.3);
  pages.commit();
  quotes.forEach((line, i) => {
    const from = new Vector3(left + 1.05, y(line), 0.06);
    const agent = agentAt[i === 1 ? 1 : i % 2];
    links.set(i, from, bow(from, agent, 0.2), agent, 0.25, 0.4);
    links.set(quotes.length + i, agent, bow(agent, checkAt[i], 0.1), checkAt[i], 0.25, 0.6);
    links.set(quotes.length * 2 + i, checkAt[i], bow(checkAt[i], out, 0), out, 0.25, 0.05);
  });
  agentAt.forEach((a, i) => {
    const to = new Vector3(left + 1.25, a.y, 0);
    links.set(quotes.length * 3 + i, to, bow(to, a, 0), a, 0.1, 0.4);
  });
  links.commit();

  let clock = 0;
  let sent = 0;
  const lit = new Float32Array(LINES);
  const agentAct = [0, 0];
  const checkAct = [0, 0, 0];
  let done = 0;
  return {
    box: [9.6, 4.4],
    view: [0.1, 0.34],
    step(time, dt, energy) {
      clock += dt * (1 + energy * 0.6);
      const t = clock % CYCLE;
      if (t < 0.1) sent = 0;
      const scan = lerp(1.6, -1.7, t / 3);
      for (let i = 0; i < LINES; i++) {
        const quoted = quotes.indexOf(i);
        const passing = Math.max(0, 1 - Math.abs(scan - y(i)) * 5);
        if (quoted >= 0 && scan < y(i) && t < 3.2) {
          if (sent === quoted) {
            run.send(quoted, 0.3);
            sent++;
          }
          lit[i] = 1;
        }
        lit[i] = t > CYCLE - 0.9 ? damp(lit[i], 0, 5, dt) : lit[i];
        lines.place(i, left - 1.02 + width[i] / 2, y(i), 0.045 + lit[i] * 0.1, width[i], 1 + lit[i] * 0.4, 1);
        lines.light(i, 0.32 + passing * 0.6 + lit[i] * 1.5);
      }
      lines.commit();
      agentAt.forEach((a, i) => {
        agentAct[i] = damp(agentAct[i], 0, 1.4, dt);
        agents.place(i, a.x, a.y, a.z, 1 + agentAct[i] * 0.08, undefined, undefined, facing * 0.8, time * 0.4 + i, 0);
        agents.light(i, 0.18 + agentAct[i]);
        glows.set(i, a, 2, agentAct[i] * 0.35, 0.2);
      });
      checkAt.forEach((c, i) => {
        checkAct[i] = damp(checkAct[i], 0, 0.7, dt);
        checks.place(i, c.x, c.y, c.z, 1, undefined, undefined, 0.2, checkAct[i] * 1.6, 0);
        checks.light(i, 0.08 + checkAct[i]);
      });
      done = damp(done, 0, 0.6, dt);
      verdict.rotation.set(0.2, time * 0.2, 0);
      verdict.material.act.value = 0.2 + done;
      glows.set(2, out, 3.4, 0.1 + done * 0.35, 0.05);
      agents.commit();
      checks.commit();
      glows.commit();
      run.step(dt, (link) => {
        const stage = Math.floor(link / quotes.length);
        const i = link % quotes.length;
        if (stage === 0) {
          agentAct[i === 1 ? 1 : i % 2] = 1;
          run.send(quotes.length + i, 0.6);
        } else if (stage === 1) {
          checkAct[i] = 1;
          run.send(quotes.length * 2 + i, 0);
        } else if (stage === 2) done = Math.min(1, done + 0.4);
      });
    },
  };
}

/** A query pulls its nearest passages out of the index. When nothing is near, it refuses. */
export function ragent(kit: Kit, root: Group): Built {
  const COUNT = kit.lite ? 90 : 150;
  const TOP = 5;
  const CYCLE = 4.2;
  const random = seeded(33);
  const hubs = [new Vector3(-2.6, 0.7, 0), new Vector3(-0.7, -0.75, 0.6), new Vector3(-1.5, 1.05, -1.2), new Vector3(-3.1, -0.85, -0.5)];
  const spread = () => (random() + random() + random() - 1.5) * 1.05;
  const passage = Array.from({ length: COUNT }, (_, i) => hubs[i % hubs.length].clone().add(new Vector3(spread(), spread() * 0.8, spread())));
  // The last query sits far from every passage, which is the case RAGent has to decline.
  const queries = [new Vector3(-2.2, 0.35, 0.9), new Vector3(-0.8, -0.35, 1.1), new Vector3(0.75, 1.65, 0.4)];
  const nearest = queries.map((q) =>
    passage.map((p, i) => [p.distanceTo(q), i] as const).sort((a, b) => a[0] - b[0]).slice(0, TOP).map(([, i]) => i),
  );
  const rerank = [2, 0, 4, 1, 3];

  const chunks = kit.solids(chip(0.15, 0.2, 0.05), COUNT, { rim: palette.blue, rimPower: 0.7 });
  const ranked = kit.solids(block(kit, 1, 0.27, 0.27, 0.05), TOP, { rimPower: 0.7 });
  const probe = new Mesh(hexagon(0.24, 0.24), kit.glass({ rimPower: 1.2 }));
  const links = kit.links(TOP * 2);
  const glows = kit.glows(1 + TOP);
  root.add(chunks, ranked, probe, links, glows);

  const act = new Float32Array(COUNT);
  const place = queries[0].clone();
  const slot = new Vector3();
  const start = new Vector3();
  let clock = 0;
  return {
    box: [9.4, 4.4],
    view: [0.14, -0.2],
    step(time, dt, energy) {
      clock += dt * (1 + energy * 0.5);
      const turn = Math.floor(clock / CYCLE) % queries.length;
      const t = (clock % CYCLE) / CYCLE;
      const refused = turn === queries.length - 1;
      place.lerp(queries[turn], 1 - Math.exp(-4 * dt));
      probe.position.copy(place);
      probe.rotation.set(facing, time * 0.6, 0);
      const search = smooth(0.12, 0.3, t) * smooth(1, 0.88, t);
      probe.material.act.value = 0.5 + search * (refused ? 0 : 0.9);
      glows.set(0, place, 2.4, refused ? 0.14 : 0.3 + search * 0.2, refused ? 0.9 : 0.05);

      const found = smooth(0.24, 0.42, t) * smooth(1, 0.9, t) * (refused ? 0 : 1);
      const order = smooth(0.52, 0.68, t);
      nearest[turn].forEach((p, k) => {
        act[p] = Math.max(act[p], found);
        // First pass order, then the reranked order.
        const row = lerp(k, rerank[k], order);
        const length = lerp(1.55 - k * 0.12, 1.9 - rerank[k] * 0.3, order) * found;
        slot.set(2.25, 1.2 - row * 0.6, 0);
        ranked.place(k, slot.x + length / 2, slot.y, k % 2 ? 0.02 : 0, Math.max(0.001, length), found, found);
        ranked.light(k, 0.12 + (rerank[k] === 0 ? order * 1.2 : 0.15));
        const reach = refused ? search * 0.1 : search;
        links.set(k, place, bow(place, passage[p], 0.12), passage[p], reach * 0.75, refused ? 0.9 : 0.1);
        start.copy(passage[p]);
        links.set(TOP + k, start, bow(start, slot, 0.5 - k * 0.2), slot, found * 0.34, 0.3);
        glows.set(1 + k, slot, 0.8, found * 0.3 * (rerank[k] === 0 ? 1 + order : 0.6), 0.1);
      });
      passage.forEach((p, i) => {
        act[i] = damp(act[i], 0, 3, dt);
        const drift = Math.sin(time * 0.5 + i) * 0.03;
        chunks.place(i, p.x, p.y + drift, p.z, 1 + act[i] * 0.7, undefined, undefined, 0, Math.sin(i) * 0.6, 0);
        chunks.light(i, 0.16 + act[i] * 1.4);
      });
      chunks.commit();
      ranked.commit();
      links.commit();
      glows.commit();
    },
  };
}

/** An anomaly wakes the investigator, three specialists report, and SQL passes a safety gate. */
export function productiq(kit: Kit, root: Group): Built {
  const BARS = 11;
  const SPIKE = 8;
  const bars = kit.solids(block(kit, 0.13, 1, 0.13, 0.03), BARS, { rim: palette.blue, rimPower: 0.6 });
  // Investigation, SQL, Feedback, Experiment, Root cause, Decision
  const at = [[-1.15, 0], [0.5, 1.25], [0.5, 0], [0.5, -1.25], [2.15, 0], [3.65, 0]].map(([x, y]) => new Vector3(x, y, 0));
  const units = kit.solids(hexagon(0.4, 0.28), at.length, { rimPower: 0.85 });
  const gate = new Mesh(block(kit, 0.07, 0.95, 0.95, 0.03), kit.glass({ clear: true, rim: palette.teal, rimPower: 1.2 }));
  gate.position.set(1.42, 1.72, -0.55);
  gate.rotation.y = -0.5;
  const table = kit.solids(new CylinderGeometry(0.36, 0.36, 0.14, kit.lite ? 24 : 36), 3, { rim: palette.blue, rimPower: 0.9 });
  const db = new Vector3(2.35, 2, -1.05);
  const from = new Vector3(-3.95 + SPIKE * 0.24, 0.5, 0);
  const route: [Vector3, Vector3, number][] = [
    [from, at[0], 0.4],
    [at[0], at[1], 0.35],
    [at[0], at[2], 0],
    [at[0], at[3], -0.35],
    [at[1], db, 0.25],
    [at[1], at[4], 0.2],
    [at[2], at[4], 0],
    [at[3], at[4], -0.2],
    [at[4], at[5], 0],
  ];
  const links = kit.links(route.length);
  route.forEach(([a, b, lift], i) => links.set(i, a, bow(a, b, lift), b, 0.28, i === 4 ? 0.8 : 0.15));
  links.commit();
  const run = traffic(kit, links, 12, 1.15, 0.1);
  const glows = kit.glows(at.length + 1);
  root.add(bars, units, gate, table, links, run.mesh, glows);

  const act = new Float32Array(at.length);
  let clock = 3.2;
  let store = 0;
  let checked = 0;
  let reports = 0;
  return {
    box: [9.8, 4.9],
    view: [0.2, -0.22],
    step(time, dt, energy) {
      const before = clock;
      clock = (clock + dt * (1 + energy * 0.6)) % 5.6;
      const spike = smooth(0.1, 0.6, clock) * smooth(5.5, 4.4, clock);
      if (before < 0.7 && clock >= 0.7) {
        run.send(0, 0.1);
        reports = 0;
      }
      for (let i = 0; i < BARS; i++) {
        const h = 0.62 + 0.22 * Math.sin(i * 1.7 + time * 0.5) + (i === SPIKE ? spike * 1.25 : 0);
        bars.place(i, -3.95 + i * 0.24, -1 + h / 2, 0, 1, h, 1);
        bars.light(i, i === SPIKE ? 0.2 + spike * 1.2 : 0.12);
      }
      at.forEach((p, i) => {
        act[i] = damp(act[i], 0, 1.1, dt);
        units.place(i, p.x, p.y, p.z, (i === 5 ? 1.35 : 1) * (1 + act[i] * 0.08), undefined, undefined, facing, time * 0.25 + i, 0);
        units.light(i, 0.14 + act[i]);
        glows.set(i, p, 1.9, act[i] * 0.38, 0.12);
      });
      store = damp(store, 0, 1.2, dt);
      checked = damp(checked, 0, 2, dt);
      gate.material.act.value = 0.35 + checked * 1.6;
      for (let i = 0; i < 3; i++) {
        table.place(i, db.x, db.y + (i - 1) * 0.19, db.z);
        table.light(i, 0.12 + store);
      }
      glows.set(at.length, gate.position, 1.6, checked * 0.35, 0);
      bars.commit();
      units.commit();
      table.commit();
      glows.commit();
      run.step(dt, (link) => {
        if (link === 0) {
          act[0] = 1;
          [1, 2, 3].forEach((l) => run.send(l, 0.1));
        } else if (link <= 3) {
          act[link] = 1;
          if (link === 1) {
            checked = 1;
            run.send(4, 0.7);
          } else run.send(link + 4, 0.1);
        } else if (link === 4) {
          store = 1;
          act[1] = 1;
          run.send(5, 0.1);
        } else if (link <= 7) {
          act[4] = 1;
          if (++reports === 3) run.send(8, 0);
        } else act[5] = 1;
      });
    },
  };
}

/** Each token attends only to itself and what came before, then climbs eight blocks. */
export function forgegpt(kit: Kit, root: Group): Built {
  const N = 8;
  const BLOCKS = 8;
  const cells = kit.solids(block(kit, 0.29, 0.29, 0.16, 0.04), (N * (N + 1)) / 2, { rimPower: 0.55 });
  const slabs = kit.solids(block(kit, 1.7, 0.2, 1.7, 0.06), BLOCKS, { rim: palette.cyan, rimPower: 0.4 });
  const tokens = kit.solids(block(kit, 0.29, 0.29, 0.29, 0.06), N, { rim: palette.blue, rimPower: 0.8 });
  const links = kit.links(N + 1);
  const glows = kit.glows(2);
  root.add(cells, slabs, tokens, links, glows);

  const step = 0.37;
  const cellAt = (row: number, col: number) => new Vector3(-3.05 + col * step, 1.35 - row * step, 0);
  const foot = new Vector3(2, -1.45, 0);
  const top = new Vector3(2, 1.75, 0);
  for (let i = 0; i < N; i++) {
    const p = cellAt(N - 1, i).setY(-1.72);
    tokens.place(i, p.x, p.y, 0);
  }
  const heat = new Float32Array((N * (N + 1)) / 2);
  let clock = 0;
  return {
    box: [6.9, 4.4],
    view: [0.2, -0.3],
    step(_, dt, energy) {
      clock += dt * (1 + energy * 0.7) * 1.05;
      const row = Math.floor(clock) % N;
      const part = clock % 1;
      let k = 0;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c <= r; c++, k++) {
          // Illustrative weights: every row favours its own position and a few earlier ones.
          const weight = 0.3 + 0.7 * Math.abs(Math.sin(r * 2.1 + c * 3.7));
          if (r === row && part > c / N) heat[k] = Math.max(heat[k], weight);
          heat[k] = damp(heat[k], 0, 0.6, dt);
          const p = cellAt(r, c);
          cells.place(k, p.x, p.y, heat[k] * 0.3);
          cells.light(k, 0.05 + heat[k] * 1.15);
        }
      }
      for (let i = 0; i < N; i++) {
        tokens.light(i, i <= row ? 0.35 + (i === row ? 0.8 : 0) : 0.02);
        const from = cellAt(N - 1, i).setY(-1.55);
        const to = cellAt(row, row);
        links.set(i, from, bow(from, to, 0), to, i <= row ? 0.12 + 0.25 * (1 - part) : 0, 0.6);
      }
      const from = cellAt(row, row);
      links.set(N, from, new Vector3(0.7, -1.6, 0.4), foot, 0.4 * smooth(0, 0.4, part), 0.1);
      const climb = part * (BLOCKS + 1.5) - 0.5;
      for (let i = 0; i < BLOCKS; i++) {
        const on = Math.max(0, 1 - Math.abs(climb - i) * 0.75);
        slabs.place(i, foot.x, -1.2 + i * 0.36, 0, 1 + on * 0.05, 1, undefined, 0, 0.25, 0);
        slabs.light(i, 0.07 + on * 0.85);
      }
      glows.set(0, top, 2.2, smooth(0.75, 1, part) * 0.55, 0);
      glows.set(1, from, 1.5, 0.35, 0.1);
      cells.commit();
      slabs.commit();
      tokens.commit();
      links.commit();
      glows.commit();
    },
  };
}

/** Three candidate routes cross the same terrain while weather moves over them. */
export function routing(kit: Kit, root: Group): Built {
  const NX = kit.lite ? 30 : 46;
  const NZ = kit.lite ? 14 : 20;
  const W = 10.4;
  const D = 4.6;
  const height = (x: number, z: number) =>
    0.42 + 0.34 * Math.sin(x * 0.75 + 0.6) * Math.cos(z * 1.1) + 0.2 * Math.sin(x * 1.7 - z * 1.3) + 0.1 * Math.cos(x * 3.1 + z * 2.2);
  const land = kit.solids(chip((W / NX) * 0.8, 1, (D / NZ) * 0.8), NX * NZ, { rim: palette.blue, rimPower: 0.35 });

  const STOPS = 7;
  const lanes = [-1.35, 0.1, 1.45];
  const route = lanes.map((z, r) =>
    Array.from({ length: STOPS }, (_, i) => {
      const u = i / (STOPS - 1);
      const x = lerp(-4.3, 4.3, u);
      const depth = Math.sin(u * Math.PI) * z + Math.sin(u * 9 + r * 2) * 0.16 * Math.sin(u * Math.PI);
      return new Vector3(x, height(x, depth) + 0.42, depth);
    }),
  );
  const legs = lanes.length * (STOPS - 1);
  const links = kit.links(legs, 18);
  const stops = kit.solids(new CylinderGeometry(0.1, 0.1, 0.12, kit.lite ? 12 : 20), lanes.length * STOPS, { rimPower: 1 });
  const cells = [new Vector3(), new Vector3()];
  const glows = kit.glows(2 + 2);
  const run = traffic(kit, links, 3, 0.9, 0.14);
  root.add(land, links, stops, run.mesh, glows);

  const risk = [0, 0, 0];
  const exposed = (x: number, z: number) => cells.reduce((m, c) => Math.max(m, clamp01(1 - Math.hypot(x - c.x, z - c.z) / 1.5)), 0);
  let best = 1;
  let moving = false;
  return {
    box: [11.6, 4],
    view: [0.62, -0.16],
    step(time, dt, energy) {
      const t = time * (0.16 + energy * 0.05);
      cells[0].set(Math.sin(t) * 3.4, 1.3, Math.cos(t * 1.3) * 1.5);
      cells[1].set(Math.cos(t * 0.8 + 2) * 3, 1.3, Math.sin(t * 1.1 + 1) * 1.6);
      let k = 0;
      for (let i = 0; i < NX; i++) {
        for (let j = 0; j < NZ; j++, k++) {
          const x = ((i + 0.5) / NX - 0.5) * W;
          const z = ((j + 0.5) / NZ - 0.5) * D;
          const h = Math.max(0.06, height(x, z));
          const wet = exposed(x, z);
          land.place(k, x, h / 2 - 0.7, z, 1, h, 1);
          land.light(k, 0.03 + wet * wet * 0.55 * (0.7 + 0.3 * Math.sin(time * 5 + k)));
        }
      }
      land.commit();
      route.forEach((stopsOn, r) => {
        const now = stopsOn.reduce((sum, s) => sum + exposed(s.x, s.z), 0) / STOPS;
        risk[r] = damp(risk[r], now, 1.5, dt);
      });
      // The calmest route leads; a small margin stops the choice flickering.
      const calmest = risk.indexOf(Math.min(...risk));
      if (risk[calmest] < risk[best] - 0.04) best = calmest;
      route.forEach((stopsOn, r) => {
        const chosen = r === best;
        stopsOn.forEach((s, i) => {
          const wet = exposed(s.x, s.z);
          stops.place(r * STOPS + i, s.x, s.y - 0.7, s.z, chosen ? 1.25 : 0.85);
          stops.light(r * STOPS + i, chosen ? 1 : 0.2 + wet * 0.4);
          if (!i) return;
          const a = stopsOn[i - 1].clone().setY(stopsOn[i - 1].y - 0.62);
          const b = s.clone().setY(s.y - 0.62);
          links.set(r * (STOPS - 1) + i - 1, a, bow(a, b, 0.05), b, chosen ? 1 : 0.28, chosen ? 0 : 0.85);
        });
      });
      stops.commit();
      links.commit();
      if (!moving) {
        moving = true;
        run.send(best * (STOPS - 1), 0);
      }
      run.step(dt, (link) => {
        const leg = link % (STOPS - 1);
        if (leg < STOPS - 2) run.send(link + 1, 0);
        else moving = false;
      });
      cells.forEach((c, i) => {
        glows.set(i, c.clone().setY(0.35), 4.2, 0.2, 0.95);
        const end = route[best][i ? STOPS - 1 : 0];
        glows.set(2 + i, end.clone().setY(end.y - 0.6), 1.3, 0.55, 0);
      });
      glows.commit();
    },
  };
}

/** Shortest jobs go first. When memory runs high the breaker closes and the queue waits. */
export function inference(kit: Kit, root: Group): Built {
  const QUEUE = 6;
  const OUT = 9;
  const random = seeded(17);
  const length = () => 0.35 + Math.floor(random() * 5) * 0.28;
  const jobs = Array.from({ length: QUEUE }, () => ({ size: length(), y: 0, x: -3, fresh: 0 }));
  jobs.sort((a, b) => a.size - b.size);
  const queue = kit.solids(block(kit, 1, 0.26, 0.5, 0.05), QUEUE, { rim: palette.blue, rimPower: 0.8 });
  const tank = new Mesh(block(kit, 1.7, 2.7, 1.5, 0.12), kit.glass({ clear: true, rim: palette.cyan, rimPower: 1 }));
  const memory = kit.solids(block(kit, 1.36, 0.15, 1.16, 0.04), 14, { rimPower: 0.5 });
  const breaker = new Mesh(block(kit, 0.09, 1.5, 1.1, 0.03), kit.glass({ rim: palette.cyan, rimPower: 1 }));
  const tokens = kit.solids(block(kit, 0.22, 0.22, 0.22, 0.05), OUT, { rimPower: 0.9 });
  const glows = kit.glows(2);
  root.add(queue, tank, memory, breaker, tokens, glows);

  const stream = Array.from({ length: OUT }, () => -1);
  let running = 0;
  let used = 0.35;
  let shut = false;
  let emit = 0;
  let gap = 0;
  let lift = 1;
  return {
    box: [8.6, 4.9],
    view: [0.24, -0.4],
    step(time, dt, energy) {
      const pace = dt * (1 + energy * 0.6);
      gap -= pace;
      if (used > 0.86) shut = true;
      if (used < 0.42) shut = false;
      if (!shut && gap < 0 && running < 2.2) {
        const [job] = jobs.splice(0, 1);
        running += job.size * 1.5;
        used = Math.min(1, used + job.size * 0.22);
        jobs.push({ size: length(), x: -5, y: -1.2, fresh: 1 });
        jobs.sort((a, b) => a.size - b.size);
        gap = 0.85;
      }
      running = Math.max(0, running - pace * 0.95);
      used = Math.max(0.12, used - pace * (shut ? 0.17 : 0.09));
      jobs.forEach((job, i) => {
        job.x = damp(job.x, -1.75 - job.size / 2, 4, dt);
        job.y = damp(job.y, 1.1 - i * 0.46, 5, dt);
        job.fresh = damp(job.fresh, 0, 1.6, dt);
        queue.place(i, job.x, job.y, 0, job.size, 1, 1);
        queue.light(i, 0.12 + (i === 0 && !shut ? 0.75 : 0) + job.fresh * 0.4);
      });
      lift = damp(lift, shut ? 0 : 1, 6, dt);
      breaker.position.set(-1.15, lift * 1.45, 0);
      breaker.material.act.value = 0.15 + (1 - lift) * 1.1;
      for (let i = 0; i < 14; i++) {
        const full = clamp01(used * 14 - i);
        memory.place(i, 0, -1.17 + i * 0.18, 0, lerp(0.4, 1, full) * (full > 0 ? 1 : 0.001), 1, full > 0 ? 1 : 0.001);
        memory.light(i, 0.1 + full * (i > 10 ? 1 : 0.42) + 0.12 * Math.sin(time * 5 - i));
      }
      emit -= pace;
      if (running > 0 && emit < 0) {
        emit = 0.26;
        const free = stream.indexOf(-1);
        if (free >= 0) stream[free] = 0;
      }
      stream.forEach((t, i) => {
        if (t < 0) return tokens.place(i, 0, 0, 0, 0.0001);
        stream[i] = t + pace * 0.42;
        const x = lerp(0.95, 4, t);
        tokens.place(i, x, 0.12 * Math.sin(x * 2 + time), 0, smooth(0, 0.12, t) * smooth(1, 0.82, t), undefined, undefined, 0.3, t * 3, 0);
        tokens.light(i, 0.9 * (1 - t) + 0.15);
        if (stream[i] > 1) stream[i] = -1;
      });
      glows.set(0, new Vector3(0, -0.4, 0), 4, 0.12 + (running > 0 ? 0.14 : 0), 0.3);
      glows.set(1, breaker.position, 1.9, (1 - lift) * 0.4, 0.4);
      queue.commit();
      memory.commit();
      tokens.commit();
      glows.commit();
    },
  };
}
