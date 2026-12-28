import { CylinderGeometry, Mesh, TorusGeometry, Vector3, type Group } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bow, damp, lerp, palette, seeded, smooth, traffic, type Kit } from '@/three/kit';
import type { Built } from '@/three/scenes';

const hexagon = (r: number, h: number) => new CylinderGeometry(r, r, h, 6);
const block = (kit: Kit, w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, kit.lite ? 2 : 4, r);

/** An orchestrator hands work to agents; agents call their tools and report back. */
export function agents(kit: Kit, root: Group): Built {
  const AGENTS = 6;
  const TOOLS = 2;
  const hub = new Mesh(hexagon(0.62, 0.5), kit.glass({ rimPower: 0.9 }));
  const shell = new Mesh(hexagon(1.02, 0.86), kit.glass({ clear: true, rim: palette.cyan }));
  const units = kit.solids(hexagon(0.36, 0.28), AGENTS, { rimPower: 0.8 });
  const tools = kit.solids(block(kit, 0.26, 0.26, 0.26), AGENTS * TOOLS, { rim: palette.blue, rimPower: 0.9 });
  const links = kit.links(AGENTS * (1 + TOOLS) + AGENTS);
  const run = traffic(kit, links, 22, 0.95);
  const glows = kit.glows(AGENTS + 1);
  root.add(hub, shell, units, tools, links, run.mesh, glows);

  const centre = new Vector3();
  const at = Array.from({ length: AGENTS }, () => new Vector3());
  const tool = Array.from({ length: AGENTS * TOOLS }, () => new Vector3());
  const act = new Float32Array(AGENTS);
  const toolAct = new Float32Array(AGENTS * TOOLS);
  let next = 0;
  let turn = 0;
  let hubAct = 0;

  return {
    box: [8.4, 4.7],
    view: [0.62, 0],
    step(time, dt, energy) {
      hub.rotation.y = time * 0.25;
      shell.rotation.y = -time * 0.12;
      hubAct = damp(hubAct, 0, 2, dt);
      hub.material.act.value = 0.5 + hubAct;
      for (let i = 0; i < AGENTS; i++) {
        const a = (i / AGENTS) * Math.PI * 2 + time * 0.07;
        at[i].set(Math.cos(a) * 2.35, Math.sin(time * 0.6 + i * 1.7) * 0.16, Math.sin(a) * 1.85);
        act[i] = damp(act[i], 0, 1.7, dt);
        units.place(i, at[i].x, at[i].y, at[i].z, 1 + act[i] * 0.1, undefined, undefined, 0, time * 0.3 + i, 0);
        units.light(i, 0.12 + act[i]);
        glows.set(i, at[i], 1.7, act[i] * 0.4, 0.2);
        links.set(i, centre, bow(centre, at[i], 0.75), at[i], 0.22 + act[i] * 0.5, 0.05);
        for (let k = 0; k < TOOLS; k++) {
          const n = i * TOOLS + k;
          const b = a + (k ? 0.24 : -0.24);
          toolAct[n] = damp(toolAct[n], 0, 1.6, dt);
          tool[n].set(Math.cos(b) * 3.6, at[i].y + 0.1 * Math.sin(time + n), Math.sin(b) * 2.9);
          tools.place(n, tool[n].x, tool[n].y, tool[n].z, 1 + toolAct[n] * 0.15, undefined, undefined, 0.3, time * 0.2 + n, 0);
          tools.light(n, 0.08 + toolAct[n]);
          links.set(AGENTS + n, at[i], bow(at[i], tool[n], 0.3), tool[n], 0.16 + toolAct[n] * 0.45, 0.75);
        }
        // Neighbours hand results to each other directly.
        const peer = at[(i + 1) % AGENTS];
        links.set(AGENTS * (1 + TOOLS) + i, at[i], bow(at[i], peer, -0.35), peer, 0.07, 0.4);
      }
      glows.set(AGENTS, centre, 4, 0.2 + hubAct * 0.2, 0.2);
      units.commit();
      tools.commit();
      links.commit();
      glows.commit();

      next -= dt * (1 + energy * 1.4);
      if (next < 0) {
        next = 1.05;
        hubAct = 1;
        run.send(turn % AGENTS);
        run.send((turn + 2) % AGENTS);
        if (turn % 2) run.send(AGENTS * (1 + TOOLS) + (turn % AGENTS), 0.4);
        turn += 5;
      }
      run.step(dt, (link) => {
        if (link < AGENTS) {
          act[link] = 1;
          for (let k = 0; k < TOOLS; k++) run.send(AGENTS + link * TOOLS + k, 0.7);
        } else if (link < AGENTS * (1 + TOOLS)) toolAct[link - AGENTS] = 1;
      });
    },
  };
}

/** Requests enter one gateway, fan out over replicated services and settle in storage. */
export function backend(kit: Kit, root: Group): Built {
  const SERVICES = 4;
  const REPLICAS = 4;
  const gateway = new Mesh(block(kit, 2.5, 0.26, 1.3, 0.09), kit.glass({ rimPower: 0.9 }));
  gateway.position.y = 1.55;
  const deck = kit.solids(block(kit, 1.2, 0.1, 1.2), SERVICES, { clear: true, rim: palette.cyan, rimPower: 0.8 });
  const pods = kit.solids(block(kit, 0.42, 0.42, 0.42, 0.07), SERVICES * REPLICAS, { rimPower: 0.55 });
  const stores = kit.solids(new CylinderGeometry(0.5, 0.5, 0.17, kit.lite ? 24 : 40), 9, { rim: palette.blue, rimPower: 0.9 });
  const links = kit.links(SERVICES + SERVICES * 2);
  const run = traffic(kit, links, 20, 1.15, 0.1);
  const glows = kit.glows(SERVICES + 1);
  root.add(gateway, deck, pods, stores, links, run.mesh, glows);

  const from = new Vector3(0, 1.42, 0);
  const service = Array.from({ length: SERVICES }, (_, i) => new Vector3((i - 1.5) * 1.5, 0, 0));
  const store = [-1.7, 0, 1.7].map((x) => new Vector3(x, -1.6, 0));
  service.forEach((s, i) => {
    const top = s.clone().setY(0.45);
    links.set(i, from, new Vector3(s.x * 0.95, 1.3, 0.3), top, 0.3, 0.05);
    [0, 1].forEach((k) => {
      const to = store[Math.min(2, Math.floor((i + k) * 0.75))];
      links.set(SERVICES + i * 2 + k, s.clone().setY(-0.3), new Vector3(s.x, -1, 0.35), to.clone().setY(-1.3), 0.2, 0.7);
    });
    deck.place(i, s.x, -0.3, 0);
  });
  deck.commit();
  links.commit();

  const act = new Float32Array(SERVICES * REPLICAS);
  const storeAct = new Float32Array(3);
  let gate = 0;
  let next = 0;
  let turn = 0;
  return {
    box: [7.2, 5.1],
    view: [0.36, -0.5],
    step(time, dt, energy) {
      gate = damp(gate, 0, 2.4, dt);
      gateway.material.act.value = 0.25 + gate;
      act.forEach((_, n) => {
        act[n] = damp(act[n], 0, 1.3, dt);
        const s = service[Math.floor(n / REPLICAS)];
        const x = s.x + ((n % 2) - 0.5) * 0.52;
        const z = (Math.floor((n % REPLICAS) / 2) - 0.5) * 0.52;
        pods.place(n, x, act[n] * 0.12 + 0.01 * Math.sin(time * 2 + n), z);
        pods.light(n, 0.06 + act[n]);
      });
      for (let n = 0; n < 9; n++) {
        const s = Math.floor(n / 3);
        if (n % 3 === 0) storeAct[s] = damp(storeAct[s], 0, 1.3, dt);
        stores.place(n, store[s].x, store[s].y + ((n % 3) - 1) * 0.23, 0);
        stores.light(n, 0.1 + storeAct[s] * (1 - (n % 3) * 0.25));
      }
      service.forEach((s, i) => glows.set(i, s, 2.2, Math.max(...act.slice(i * REPLICAS, (i + 1) * REPLICAS)) * 0.22, 0.2));
      glows.set(SERVICES, gateway.position, 3.4, 0.12 + gate * 0.16, 0.2);
      pods.commit();
      stores.commit();
      glows.commit();

      next -= dt * (1 + energy * 1.6);
      if (next < 0) {
        next = 0.42;
        gate = 1;
        run.send((turn * 3) % SERVICES);
        turn++;
      }
      run.step(dt, (link) => {
        if (link < SERVICES) {
          act[link * REPLICAS + (turn % REPLICAS)] = 1;
          run.send(SERVICES + link * 2 + (turn % 2), 0.7);
        } else storeAct[Math.min(2, Math.floor((Math.floor((link - SERVICES) / 2) + ((link - SERVICES) % 2)) * 0.75))] = 1;
      });
    },
  };
}

/** Raw records cross three gates, lose their disorder and land in columns. */
export function data(kit: Kit, root: Group): Built {
  const COUNT = kit.lite ? 150 : 300;
  const GATES = [-1.75, -0.35, 1.05];
  const COLUMNS = 5;
  const ROWS = 3;
  const random = seeded(21);
  const records = kit.glows(COUNT);
  const record = Array.from({ length: COUNT }, () => ({
    t: random(),
    y: random() * 2 - 1,
    z: random() * 2 - 1,
    speed: 0.075 + random() * 0.045,
    lane: Math.floor(random() * ROWS),
    phase: random() * 6.28,
  }));
  const gates = GATES.map((x, i) => {
    const gate = new Mesh(new TorusGeometry(1.32 - i * 0.24, 0.055, kit.lite ? 8 : 14, kit.lite ? 40 : 72), kit.glass({ rim: i === 2 ? palette.teal : palette.blue, rimPower: 1.1 }));
    gate.position.x = x;
    gate.rotation.y = Math.PI / 2;
    root.add(gate);
    return gate;
  });
  const cells = kit.solids(block(kit, 0.34, 0.34, 0.34, 0.05), COLUMNS * ROWS * 3, { rimPower: 0.5 });
  const base = new Mesh(block(kit, 2.3, 0.1, 1.7), kit.glass({ clear: true, rim: palette.cyan }));
  base.position.set(3, -0.78, 0);
  root.add(records, cells, base);

  const p = new Vector3();
  const heat = new Float32Array(COLUMNS * ROWS);
  return {
    box: [9.6, 3.8],
    view: [0.3, -0.42],
    step(time, dt, energy) {
      record.forEach((r, i) => {
        r.t += r.speed * dt * (1 + energy * 0.8);
        if (r.t > 1) {
          r.t = 0;
          heat[(i % COLUMNS) * ROWS + r.lane] = 1;
        }
        const x = lerp(-4.2, 2.3, r.t);
        // Each gate removes part of the spread, so what leaves the last one runs in lanes.
        const order = GATES.reduce((sum, g) => sum + smooth(g - 0.7, g + 0.15, x) / 3, 0);
        const loose = 1 - order;
        const swirl = time * 0.7 + r.phase;
        p.set(
          x,
          lerp(r.y * 1.35 + Math.sin(swirl) * 0.2, (r.lane - 1) * 0.42 - 0.15, order),
          lerp(r.z * 1.2 + Math.cos(swirl) * 0.2, ((i % 3) - 1) * 0.42, order),
        );
        records.set(i, p, 0.09 + order * 0.06, smooth(0, 0.08, r.t) * smooth(1, 0.95, r.t) * (0.55 + order * 0.45), loose);
      });
      records.commit();
      gates.forEach((gate, i) => {
        gate.rotation.z = time * (0.2 - i * 0.1);
        gate.material.act.value = 0.25 + 0.2 * Math.sin(time * 1.6 - i * 1.1) + energy * 0.3;
      });
      for (let c = 0; c < COLUMNS; c++) {
        for (let r = 0; r < ROWS; r++) {
          const n = c * ROWS + r;
          heat[n] = damp(heat[n], 0, 1.1, dt);
          for (let d = 0; d < 3; d++) {
            const filled = 0.5 + 0.5 * Math.sin(time * 0.25 + c * 1.3 + d);
            const up = r === 2 ? smooth(0.25, 0.7, filled) : 1;
            cells.place(n * 3 + d, 2.2 + c * 0.41, -0.54 + r * 0.41, (d - 1) * 0.42, up);
            cells.light(n * 3 + d, 0.08 + heat[n] * (d === 1 ? 0.9 : 0.45));
          }
        }
      }
      cells.commit();
    },
  };
}

/** An input activates part of each layer in turn; the signal narrows to one output. */
export function learning(kit: Kit, root: Group): Built {
  const LAYERS = [5, 5, 4, 3, 1];
  const random = seeded(5);
  const node: { layer: number; at: Vector3; act: number }[] = [];
  LAYERS.forEach((size, layer) => {
    for (let i = 0; i < size * size; i++) {
      const at = new Vector3((layer - 2) * 1.72, ((i % size) - (size - 1) / 2) * 0.52, (Math.floor(i / size) - (size - 1) / 2) * 0.52);
      node.push({ layer, at, act: 0 });
    }
  });
  const cubes = kit.solids(block(kit, 0.24, 0.24, 0.24, 0.05), node.length, { rimPower: 0.6 });
  const plates = LAYERS.slice(0, 4).map((size, layer) => {
    const plate = new Mesh(block(kit, 0.05, size * 0.52 + 0.3, size * 0.52 + 0.3, 0.02), kit.glass({ clear: true, rim: palette.blue, rimPower: 0.7 }));
    plate.position.x = (layer - 2) * 1.72;
    root.add(plate);
    return plate;
  });
  const edge: [number, number, number][] = [];
  node.forEach((n, i) => {
    const following = node.map((m, k) => [m, k] as const).filter(([m]) => m.layer === n.layer + 1);
    const picks = n.layer === 3 ? 1 : 2;
    for (let k = 0; k < picks && following.length; k++) edge.push([i, following[Math.floor(random() * following.length)][1], random()]);
  });
  const links = kit.links(edge.length, 14);
  const glows = kit.glows(node.length);
  root.add(cubes, links, glows);

  let clock = 0;
  let sample = 0;
  return {
    box: [8.4, 4.1],
    view: [0.3, -0.62],
    step(time, dt, energy) {
      clock += dt * (1 + energy * 0.7);
      const wave = (clock % 3.6) * 1.75 - 0.4;
      sample = Math.floor(clock / 3.6);
      node.forEach((n, i) => {
        // The same nodes fire for the whole of one sample, and different ones for the next.
        const chosen = n.layer === 4 || Math.sin(i * 12.9 + sample * 4.7) > 0.25;
        if (chosen && Math.abs(wave - n.layer) < 0.22) n.act = Math.min(1, n.act + dt * 7);
        n.act = damp(n.act, 0, 1.15, dt);
        cubes.place(i, n.at.x, n.at.y, n.at.z, (n.layer === 4 ? 2.3 : 1) * (1 + n.act * 0.18), undefined, undefined, 0, n.layer === 4 ? time * 0.3 : 0, 0);
        cubes.light(i, 0.05 + n.act * 1.1);
        glows.set(i, n.at, n.layer === 4 ? 3 : 0.95, n.act * 0.4 + (n.layer === 4 ? 0.12 : 0), 0.15);
      });
      edge.forEach(([a, b], i) => {
        const from = node[a];
        const to = node[b];
        links.set(i, from.at, bow(from.at, to.at, 0), to.at, 0.05 + Math.min(from.act, 0.25 + to.act) * 0.8, 0.5 - from.act * 0.4);
      });
      plates.forEach((plate, i) => (plate.material.act.value = smooth(0.6, 0, Math.abs(wave - i)) * 0.5));
      cubes.commit();
      glows.commit();
      links.commit();
    },
  };
}
