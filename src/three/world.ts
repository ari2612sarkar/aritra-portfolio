import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Euler,
  Group,
  LineLoop,
  Mesh,
  PerspectiveCamera,
  Points,
  Quaternion,
  Scene,
  Vector2,
  Vector3,
  type ShaderMaterial,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp01, damp, disposeTree, lerp, seeded, smooth, type Kit } from '@/three/kit';

/**
 * The hero environment.
 *
 * It names colour roles only; the theme decides whether they are red and orange
 * light in the dark or green ink on ivory.
 *
 * A kernel of 64 glass compute cells sits at the centre. Unordered data arrives
 * from the left, passes through it and leaves in ordered lanes. Agents and
 * services ride three orbits around it and exchange packets over curved links.
 *
 * Scrolling separates the kernel into four groups of sixteen cells. Each takes a
 * form that belongs to one discipline and travels to that discipline's card.
 */

const FOV = 35;
const DISTANCE = 14;
const CELLS = 4;
const PITCH = 0.54;
const GROUPS = 4;
const NODES = 12;
const NODE_LINKS = 10;
const GROUP_LINKS = 6;
const LINKS = NODES + NODE_LINKS + GROUP_LINKS;
/** Distant systems of a few parts each. They only move with the camera, which is what gives the space its depth. */
const FAR = 13;
const FAR_PARTS = 5;
const PAIRS = [[0, 1], [1, 3], [3, 2], [2, 0], [0, 3], [1, 2]] as const;

/** Where sixteen cells sit once a group has its own form. */
const FORMS: ((i: number) => [x: number, y: number, z: number, scale: number])[] = [
  // Agents: an orchestrator with a ring around it
  (i) => {
    if (i === 0) return [0, 0, 0, 1.5];
    const a = ((i - 1) / 15) * Math.PI * 2;
    const r = i % 2 ? 1.15 : 0.78;
    return [Math.cos(a) * r, Math.sin(a) * r * 0.55, Math.sin(a) * r * 0.8, i % 2 ? 0.62 : 0.42];
  },
  // Backend: services stacked in tiers
  (i) => [((i % 4) - 1.5) * 0.5, (Math.floor(i / 8) - 0.5) * 0.95, (Math.floor((i % 8) / 4) - 0.5) * 0.62, 0.8],
  // Data: a column of storage
  (i) => {
    const a = ((i % 4) / 4) * Math.PI * 2 + Math.floor(i / 4) * 0.4;
    return [Math.cos(a) * 0.42, (Math.floor(i / 4) - 1.5) * 0.5, Math.sin(a) * 0.42, 0.84];
  },
  // Learning: four layers of four
  (i) => [(Math.floor(i / 4) - 1.5) * 0.72, ((i % 4) - 1.5) * 0.5, 0, 0.6],
];

export type WorldState = {
  /** 0: one kernel. 1: four separate groups. */
  split: number;
  /** Camera progress through the stage. */
  travel: number;
};

export class World {
  readonly state: WorldState = { split: 0, travel: 0 };
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  /** Per group: where its card is, in normalised device coordinates, how far it has
   *  docked, and how hidden it is on the way. */
  readonly docks = Array.from({ length: GROUPS }, () => ({ x: 0, y: -2, amount: 0, hidden: 0 }));
  readonly pointer = { x: 0, y: 0 };

  private readonly kit: Kit;
  private readonly cells;
  private readonly shell;
  private readonly nodes;
  private readonly links;
  private readonly packets;
  private readonly glows;
  private readonly air;
  private readonly stream: Points<BufferGeometry, ShaderMaterial>;
  private readonly rings: LineLoop<BufferGeometry, ShaderMaterial>[] = [];
  private readonly orbits = new Group();
  private readonly backdrop;

  private readonly cell = Array.from({ length: CELLS ** 3 }, (_, n) => {
    const x = n % CELLS;
    const y = Math.floor(n / CELLS) % CELLS;
    const z = Math.floor(n / CELLS ** 2);
    const group = (x >= CELLS / 2 ? 1 : 0) + (y < CELLS / 2 ? 2 : 0);
    return {
      group,
      slot: 0,
      home: new Vector3(x, y, z).subScalar((CELLS - 1) / 2).multiplyScalar(PITCH),
      phase: 0,
      delay: 0,
      size: 1,
    };
  });
  private readonly node;
  private readonly packet;
  private readonly pair: [number, number][];

  /** Out-of-focus lights in front of and behind the kernel, for depth. */
  private readonly motes = Array.from({ length: 64 }, () => ({ x: 0, y: 0, z: 0, size: 0, seed: 0 }));

  private readonly core = new Vector3();
  private coreScale = 1;
  private readonly centres = Array.from({ length: GROUPS }, () => new Vector3());
  private readonly view = { x: 0, y: 0 };
  private wide = true;
  private aspect = 1.6;

  constructor(kit: Kit, particles: number) {
    this.kit = kit;
    const random = seeded(7);
    const { scene } = this;

    const counters = [0, 0, 0, 0];
    for (const c of this.cell) {
      c.slot = counters[c.group]++;
      c.phase = random() * 6.28;
      c.delay = random() * 0.22;
      c.size = 0.66 + random() * 0.4;
    }

    kit.fog.value.set(16, 42);
    this.backdrop = kit.backdrop(
      /* glsl */ `
      uniform vec2 uCore; uniform float uAspect; uniform float uQuiet;
      void main() {
        vec2 reach = vec2(uAspect, 1.0);
        float near = length((vAt - uCore) * reach);
        float low = length((vAt - uCore + vec2(0.25, 0.75)) * reach);
        // One pool of light behind the kernel, a second, warmer one beneath it.
        float a = exp(-near * near * mix(2.6, 1.15, uPaper)) * mix(0.024, 0.12, uPaper) * (0.55 + 0.45 * uQuiet);
        float b = exp(-low * low * mix(1.8, 0.8, uPaper)) * mix(0.007, 0.16, uPaper);
        vec3 color = mix(uGround + uPrimary * a * 0.62 + uThird * b * 0.5, mix(mix(uGround, uPrimary, a), uThird, b), uPaper);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * uGrain;
      }`,
      { uCore: { value: new Vector2() }, uAspect: { value: 1.6 }, uQuiet: { value: 1 } },
    );
    scene.add(this.backdrop, this.buildDistance(random));

    const segments = kit.lite ? 2 : 3;
    this.cells = kit.solids(new RoundedBoxGeometry(0.46, 0.46, 0.46, segments, 0.09), this.cell.length, { rimPower: 0.5 });
    scene.add(this.cells);

    this.shell = new Mesh(new RoundedBoxGeometry(3.1, 3.3, 3.1, 5, 0.34), kit.glass({ clear: true, rimPower: 0.4 }));
    scene.add(this.shell);

    // Three orbits. Agents, services and stores ride them.
    const tilts: [number, number, number, number][] = [
      [2.75, 0.42, 0, 0.2],
      [3.55, -0.34, 0.3, -0.38],
      [4.5, 0.18, -0.2, 0.62],
    ];
    this.node = Array.from({ length: NODES }, (_, i) => ({
      ring: i % 3,
      angle: random() * 6.28 + Math.floor(i / 3) * 1.57,
      speed: (0.05 + random() * 0.05) * (i % 3 === 1 ? -1 : 1),
      size: 0.75 + random() * 0.5,
      group: i % GROUPS,
      act: 0,
      at: new Vector3(),
      spin: random() * 6,
    }));
    this.nodes = [
      kit.solids(new CylinderGeometry(0.2, 0.2, 0.16, 6), 4, { rim: 'primary', rimPower: 0.9 }),
      kit.solids(new RoundedBoxGeometry(0.42, 0.13, 0.42, segments, 0.04), 8, { rim: 'second', rimPower: 0.7 }),
      kit.solids(new CylinderGeometry(0.17, 0.17, 0.09, kit.lite ? 18 : 32), 12, { rim: 'third', rimPower: 1 }),
    ];
    scene.add(...this.nodes);
    for (const [radius, rx, ry, rz] of tilts) {
      const points = 160;
      const position = new Float32Array(points * 3);
      const around = new Float32Array(points);
      for (let i = 0; i < points; i++) {
        const a = (i / points) * Math.PI * 2;
        position.set([Math.cos(a) * radius, 0, Math.sin(a) * radius], i * 3);
        around[i] = i / points;
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(position, 3));
      geometry.setAttribute('aU', new BufferAttribute(around, 1));
      const ring = new LineLoop(
        geometry,
        kit.streamMaterial(
          'attribute float aU; varying float vU; void main() { vU = aU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          /* glsl */ `uniform float uFade; uniform float uTime; varying float vU;
          void main() {
            float sweep = pow(fract(vU - uTime), 7.0) + pow(fract(vU - uTime + 0.5), 12.0);
            gl_FragColor = vec4(tint(0.35), (0.1 + 0.55 * sweep) * uFade);
            #include <colorspace_fragment>
          }`,
          { uTime: { value: 0 } },
        ),
      );
      ring.rotation.set(rx, ry, rz);
      ring.frustumCulled = false;
      this.rings.push(ring);
      this.orbits.add(ring);
    }
    scene.add(this.orbits);

    this.pair = Array.from({ length: NODE_LINKS }, (_, i) => [i, (i + 3 + Math.floor(random() * 5)) % NODES]);
    this.links = kit.links(LINKS, kit.lite ? 16 : 30);
    this.packets = kit.packets(kit.lite ? 26 : 56);
    this.packet = Array.from({ length: kit.lite ? 26 : 56 }, () => ({
      link: Math.floor(random() * LINKS),
      t: random(),
      speed: 0.16 + random() * 0.3,
      size: 0.05 + random() * 0.07,
    }));
    this.glows = kit.glows(NODES + 1 + GROUPS);
    scene.add(this.links, this.packets, this.glows);

    this.stream = this.buildStream(particles, random);
    this.air = kit.glows(this.motes.length);
    this.motes.forEach((_, i) => {
      const depth = random();
      this.motes[i] = { x: random() * 2 - 1, y: random() * 2 - 1, z: lerp(-16, 7, depth), size: 0.05 + depth ** 5 * 0.7, seed: random() * 6.28 };
    });
    scene.add(this.stream, this.air);
  }

  /** Small systems far behind the kernel, linked to each other and sinking into the ground colour. */
  private buildDistance(random: () => number) {
    const group = new Group();
    const parts = this.kit.solids(new RoundedBoxGeometry(0.5, 0.5, 0.5, 1, 0.08), FAR * FAR_PARTS, { rim: 'second', rimPower: 0.35 });
    const links = this.kit.links(FAR, 20);
    const at = Array.from({ length: FAR }, (_, i) => {
      const depth = lerp(-8, -19, (i * 0.618) % 1);
      const reach = (DISTANCE - depth) / DISTANCE;
      // Around the edges of the frame, so nothing sits behind the text.
      const angle = (i / FAR) * Math.PI * 2 + random() * 0.3;
      const y = Math.sin(angle);
      // Lower at the top than at the bottom, to stay clear of the header.
      return new Vector3(Math.cos(angle) * (6 + random() * 2.6) * reach, y * (y > 0 ? 2.4 + random() * 0.8 : 3 + random() * 1.6) * reach, depth);
    });
    at.forEach((p, i) => {
      const size = 0.5 + random() * 0.6;
      for (let k = 0; k < FAR_PARTS; k++) {
        const n = i * FAR_PARTS + k;
        const s = size * (k ? 0.55 + random() * 0.4 : 1.3);
        parts.place(n, p.x + (k ? (random() - 0.5) * 2.4 : 0), p.y + (k ? (random() - 0.5) * 1.8 : 0), p.z + (k ? (random() - 0.5) * 2 : 0), s, s, s, random() * 0.6, random() * 1.6, 0);
        parts.light(n, random() ** 4 * 0.6);
      }
      const to = at[(i + 1) % FAR];
      links.set(i, p, new Vector3().addVectors(p, to).multiplyScalar(0.46), to, 0.07, 0.6);
    });
    parts.commit();
    links.commit();
    group.add(parts, links);
    return group;
  }

  /** Unordered on the way in, ordered on the way out. Runs entirely on the GPU. */
  private buildStream(count: number, random: () => number) {
    const seeds = new Float32Array(count * 4);
    const lanes = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      seeds.set([random(), random() * 2 - 1, random() * 2 - 1, 0.6 + random() * 0.8], i * 4);
      lanes.set([Math.floor(random() * 7) - 3, Math.floor(random() * GROUPS)], i * 2);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('aSeed', new BufferAttribute(seeds, 4));
    geometry.setAttribute('aLane', new BufferAttribute(lanes, 2));
    const points = new Points(
      geometry,
      this.kit.streamMaterial(
        /* glsl */ `
        attribute vec4 aSeed; attribute vec2 aLane;
        uniform float uTime, uSplit, uPixel, uQuiet, uSpan;
        uniform vec3 uCore; uniform vec3 uGroup[4];
        varying vec2 vS;
        vec3 curve(vec3 a, vec3 c, vec3 b, float t) { float k = 1.0 - t; return k * k * a + 2.0 * k * t * c + t * t * b; }
        void main() {
          float u = fract(aSeed.x + uTime * 0.028 * aSeed.w);
          vec3 p; float alpha; float mixer;
          if (u < 0.5) {
            float t = u * 2.0;
            vec3 from = vec3(uCore.x - uSpan, aSeed.y * 5.5 + 0.8, -7.0 + aSeed.z * 5.0);
            vec3 mid = vec3(uCore.x - uSpan * 0.42, uCore.y - 1.6 + aSeed.y * 2.6, aSeed.z * 2.5);
            p = curve(from, mid, uCore, t);
            float loose = (1.0 - t) * 1.1;
            p += loose * vec3(0.0, sin(p.x * 0.8 + aSeed.z * 9.0 + uTime * 0.35), cos(p.x * 0.6 + aSeed.y * 9.0 + uTime * 0.28));
            alpha = smoothstep(0.0, 0.25, t) * smoothstep(1.0, 0.8, t) * 0.55;
            mixer = 0.85;
          } else {
            float t = (u - 0.5) * 2.0;
            vec3 to = vec3(uCore.x + uSpan * 0.8, uCore.y + aLane.x * 0.42 + 0.5, -3.5 + abs(aLane.x) * 0.3);
            vec3 mid = vec3(uCore.x + uSpan * 0.3, uCore.y + aLane.x * 0.42 - 0.3, 0.4);
            vec3 ordered = curve(uCore, mid, to, t) + vec3(0.0, aSeed.y * 0.025, aSeed.z * 0.025);
            vec3 g = uGroup[int(aLane.y)];
            vec3 bend = mix(uCore, g, 0.5) + vec3(aSeed.y, aSeed.z * 1.6, aSeed.y * 1.2) * 0.9;
            vec3 shared = curve(uCore, bend, g + vec3(aSeed.y, aSeed.z, 0.0) * 0.35, t);
            p = mix(ordered, shared, uSplit);
            alpha = smoothstep(0.06, 0.2, t) * smoothstep(1.0, 0.7, t) * mix(0.95, 0.6, uSplit);
            mixer = 0.1 + 0.25 * step(0.0, aSeed.y);
          }
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          // Quieter on the side the headline occupies.
          float ndc = gl_Position.x / gl_Position.w;
          alpha *= mix(1.0, mix(0.22, 1.0, smoothstep(-0.35, 0.35, ndc)), uQuiet);
          gl_PointSize = clamp((0.022 + 0.03 * fract(aSeed.w * 7.0)) * uPixel / -mv.z, 1.0, 7.0);
          vS = vec2(alpha, mixer);
        }`,
        /* glsl */ `
        uniform float uFade; varying vec2 vS;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          gl_FragColor = vec4(tint(vS.y), smoothstep(0.5, 0.1, d) * vS.x * uFade);
          #include <colorspace_fragment>
        }`,
        {
          uTime: { value: 0 },
          uSplit: { value: 0 },
          uQuiet: { value: 1 },
          uSpan: { value: 12 },
          uCore: { value: this.core },
          uGroup: { value: this.centres },
        },
      ),
    );
    points.frustumCulled = false;
    return points;
  }

  /** Share of the particles drawn, lowered when frames run slow. */
  density(amount: number) {
    const total = this.stream.geometry.attributes.aSeed.count;
    this.stream.geometry.setDrawRange(0, Math.floor(total * amount));
  }

  resize(width: number, height: number) {
    this.aspect = width / height;
    this.wide = this.aspect > 1.2;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
  }

  /** Half the visible width and height at the depth of the kernel. */
  private extent() {
    const h = Math.tan((FOV * Math.PI) / 360) * DISTANCE;
    return { w: h * this.aspect, h };
  }

  frame(time: number, dt: number) {
    const { split, travel } = this.state;
    const { w, h } = this.extent();
    const quiet = 1 - split;

    // Composition: beside the headline when there is width, above it when there is not.
    const homeX = this.wide ? Math.min(w * 0.55, 4.7) : 0;
    const homeY = this.wide ? -0.1 : h * 0.5;
    this.coreScale = this.wide ? Math.min(0.96, w / 7.2) : Math.min(0.66, w / 3.2);
    this.core.set(lerp(homeX, 0, smooth(0, 0.8, split)), lerp(homeY, this.wide ? 0.4 : 0.6, split), 0);

    // Camera: slow drift, cursor parallax, and a push as the page moves.
    this.view.x = damp(this.view.x, this.pointer.x, 2.4, dt);
    this.view.y = damp(this.view.y, this.pointer.y, 2.4, dt);
    this.camera.position.set(
      Math.sin(time * 0.11) * 0.5 + this.view.x * 0.85 - travel * 1.5,
      Math.sin(time * 0.083 + 1) * 0.28 - this.view.y * 0.5 + travel * 1.1,
      DISTANCE - Math.sin(split * Math.PI) * 2.6,
    );
    this.camera.lookAt(this.view.x * 0.12, 0, 0);

    this.placeCentres(w, h, time);
    this.placeCells(time);
    this.placeNodes(time, dt);
    this.placeLinks(time, dt, quiet);

    this.placeAir(time, w, h);

    this.shell.position.copy(this.core);
    this.shell.rotation.set(0.42 + Math.sin(time * 0.13) * 0.1, -time * 0.05 + 0.5, 0.12);
    this.shell.scale.setScalar(this.coreScale * (1 + split * 1.3));
    this.shell.material.fade.value = quiet;
    this.shell.visible = split < 0.5;

    this.orbits.position.copy(this.core);
    this.orbits.scale.setScalar(this.coreScale * (1 + split * 0.6));
    this.rings.forEach((ring, i) => {
      ring.material.uniforms.uTime.value = time * (i % 2 ? -0.035 : 0.045);
      ring.material.uniforms.uFade.value = quiet * quiet;
      ring.visible = quiet > 0.02;
    });

    const { kit } = this;
    kit.lamp.value.set(this.view.x * w * 0.9, -this.view.y * h * 0.9, 4.5);
    kit.inner.value.copy(this.core);
    kit.innerPower.value = (0.75 + 0.2 * Math.sin(time * 0.9)) * quiet * quiet;

    this.camera.updateMatrixWorld();
    const ground = this.backdrop.material.uniforms;
    this.local.copy(this.core).project(this.camera);
    ground.uCore.value.set(this.local.x, this.local.y);
    ground.uAspect.value = this.aspect;
    ground.uQuiet.value = quiet;

    const u = this.stream.material.uniforms;
    u.uTime.value = time;
    u.uSplit.value = smooth(0.1, 0.8, split);
    u.uQuiet.value = this.wide ? quiet : 0;
    u.uSpan.value = Math.max(8, w * 2.1);
  }

  private placeAir(time: number, w: number, h: number) {
    this.motes.forEach((m, i) => {
      const reach = (DISTANCE - m.z) / DISTANCE;
      this.local.set(
        m.x * w * reach * 1.15 + Math.sin(time * 0.06 + m.seed) * 0.6,
        m.y * h * reach * 1.15 + Math.cos(time * 0.05 + m.seed * 2) * 0.4,
        m.z,
      );
      const side = this.wide && m.x < 0 ? 0.45 : 1;
      this.air.set(i, this.local, m.size, (m.size > 0.3 ? 0.07 : 0.4) * side * (0.6 + 0.4 * Math.sin(time * 0.4 + m.seed)), m.seed / 6.28);
    });
    this.air.commit();
  }

  private placeCentres(w: number, h: number, time: number) {
    const spreadX = this.wide ? Math.min(w * 0.52, 3.9) : w * 0.46;
    const spreadY = this.wide ? h * 0.42 : h * 0.4;
    this.centres.forEach((centre, g) => {
      const x = g % 2 ? spreadX : -spreadX;
      // On phones the text sits between the pairs, a little below the middle.
      const y = g < 2 ? spreadY : this.wide ? -spreadY : -h * 0.58;
      const dock = this.docks[g];
      const d = smooth(0, 1, dock.amount);
      centre.set(
        lerp(x + Math.sin(time * 0.3 + g) * 0.12, dock.x * w, d),
        lerp(y + Math.cos(time * 0.26 + g * 2) * 0.12, dock.y * h, d),
        lerp(0.4, 0, d),
      );
    });
  }

  private readonly spinning = new Quaternion();
  private readonly turned = new Vector3();
  private readonly formed = new Vector3();

  private placeCells(time: number) {
    const spin = new Euler(0.42 + Math.sin(time * 0.17) * 0.08, time * 0.09 + 0.6, 0.1);
    this.spinning.setFromEuler(spin);
    this.cell.forEach((c, i) => {
      // A wave of work passes through the kernel; busy cells light up and lift out.
      const wave = Math.sin(time * 0.85 - c.home.x * 1.5 - c.home.y * 0.8 + c.home.z * 0.6);
      const flicker = Math.max(0, Math.sin(time * 1.4 + c.phase * 3));
      const busy = Math.max(0, wave) ** 5 * (0.45 + 0.55 * flicker);

      const p = smooth(c.delay, c.delay + 0.72, this.state.split);
      this.turned.copy(c.home).multiplyScalar(this.coreScale * (1.02 + busy * 0.14 + 0.05 * Math.sin(time * 0.5 + c.phase)));
      // Layers slide over one another, so the kernel never settles into one block.
      this.turned.x += Math.sin(time * 0.21 + c.home.y * 2.6) * 0.17 * this.coreScale;
      this.turned.z += Math.cos(time * 0.17 + c.home.y * 3.4) * 0.17 * this.coreScale;
      this.turned.y *= 1.1 + 0.07 * Math.sin(time * 0.33);
      this.turned.applyQuaternion(this.spinning).add(this.core);

      const centre = this.centres[c.group];
      const dock = this.docks[c.group].amount;
      const [fx, fy, fz, fs] = FORMS[c.group](c.slot);
      const size = (this.wide ? 0.95 : 0.55) * lerp(1, 0.62, dock);
      const sway = time * 0.22 + c.group;
      const cos = Math.cos(Math.sin(sway) * 0.5);
      const sin = Math.sin(Math.sin(sway) * 0.5);
      this.formed.set(fx * cos + fz * sin, fy, fz * cos - fx * sin).multiplyScalar(size).add(centre);

      // Cells leave on an arc, so the kernel opens instead of sliding apart.
      const arc = Math.sin(p * Math.PI) * 1.1;
      const x = lerp(this.turned.x, this.formed.x, p) + Math.cos(c.phase) * arc * 0.55;
      const y = lerp(this.turned.y, this.formed.y, p) + Math.sin(c.phase) * arc * 0.55;
      const z = lerp(this.turned.z, this.formed.z, p) + arc * 1.2;
      const gone = (1 - smooth(0.55, 1, dock)) * (1 - this.docks[c.group].hidden);
      const scale = lerp(this.coreScale * (c.size + busy * 0.12), fs * size, p) * gone;
      const turn = 1 - p;
      this.cells.place(
        i, x, y, z, scale, scale, scale,
        spin.x * turn + p * 0.25 + arc * c.phase * 0.25,
        spin.y * turn + p * (0.4 + Math.sin(sway) * 0.5) + arc * 0.8,
        spin.z * turn,
      );
      this.cells.light(i, busy * 1.7 + p * 0.06 + (c.slot === 0 ? p * 0.45 : 0));
    });
    this.cells.commit();
  }

  private readonly local = new Vector3();

  private placeNodes(time: number, dt: number) {
    const [agents, services, stores] = this.nodes;
    const { split } = this.state;
    const p = smooth(0.15, 0.95, split);
    const { w, h } = this.extent();
    const radii = [2.75, 3.55, 4.5];
    this.node.forEach((n, i) => {
      n.act = damp(n.act, 0, 1.6, dt);
      const a = n.angle + time * n.speed;
      this.local.set(Math.cos(a) * radii[n.ring], 0, Math.sin(a) * radii[n.ring]).applyEuler(this.rings[n.ring].rotation);
      this.local.multiplyScalar(this.coreScale).add(this.core);
      const centre = this.centres[n.group];
      const dock = this.docks[n.group].amount;
      const near = (1.35 + n.ring * 0.25) * (this.wide ? 1 : 0.6);
      n.at.set(
        lerp(this.local.x, centre.x + Math.cos(a * 2) * near, p),
        lerp(this.local.y, centre.y + Math.sin(a * 2) * near * 0.6, p),
        lerp(this.local.z, Math.sin(a * 2 + 1) * 0.7, p),
      );
      // Parts shrink away before their orbit takes them behind the headline or, on phones, the header.
      const clear = lerp(this.wide ? smooth(0.1, 0.24, n.at.x / w) : 1 - smooth(0.7, 0.82, n.at.y / h), 1, p);
      const s = clear * n.size * this.coreScale * (1 - smooth(0.4, 0.9, dock)) * (1 - this.docks[n.group].hidden) * lerp(1, 0.7, p);
      const tilt = Math.sin(time * 0.4 + n.spin) * 0.35;
      const { x, y, z } = n.at;
      const k = Math.floor(i / 3);
      if (n.ring === 0) {
        agents.place(k, x, y, z, s, s, s, 1.1 + tilt, time * 0.3 + n.spin, 0);
        agents.light(k, 0.25 + n.act);
      } else if (n.ring === 1) {
        for (const tier of [0, 1]) {
          services.place(k * 2 + tier, x, y + (tier - 0.5) * 0.19 * s, z, s, s, s, 0.35, n.spin + time * 0.12, 0);
          services.light(k * 2 + tier, 0.12 + n.act * (tier ? 1 : 0.6));
        }
      } else {
        for (const tier of [0, 1, 2]) {
          stores.place(k * 3 + tier, x, y + (tier - 1) * 0.125 * s, z, s, s, s, 0.35, 0, 0);
          stores.light(k * 3 + tier, 0.12 + n.act * (0.5 + tier * 0.25));
        }
      }
      this.glows.set(i, n.at, 0.9 * s, 0.12 + n.act * 0.5, n.ring * 0.4);
    });
    agents.commit();
    services.commit();
    stores.commit();
    this.glows.set(NODES, this.core, 3.6 * this.coreScale, (0.85 + 0.15 * Math.sin(time * 0.9)) * (1 - split), 0.2);
    this.centres.forEach((c, g) => {
      this.glows.set(NODES + 1 + g, c, 3.4, 0.16 * split * (1 - smooth(0.3, 1, this.docks[g].amount)), g % 2 ? 0.7 : 0.1);
    });
    this.glows.commit();
  }

  private readonly control = new Vector3();
  private readonly end = new Vector3();

  private placeLinks(time: number, dt: number, quiet: number) {
    const bright = (i: number) => 0.13 + 0.22 * Math.max(0, Math.sin(time * 0.5 + i * 1.9)) ** 3;
    const docked = (g: number) => (1 - smooth(0.3, 0.8, this.docks[g].amount)) * (1 - this.docks[g].hidden);
    this.node.forEach((n, i) => {
      this.end.copy(this.core).lerp(this.centres[n.group], smooth(0.15, 0.95, this.state.split));
      this.control.addVectors(n.at, this.end).multiplyScalar(0.5);
      this.control.y += (i % 2 ? 0.9 : -0.7) * this.coreScale;
      this.control.z += 0.6;
      this.links.set(i, n.at, this.control, this.end, bright(i) * docked(n.group), 0.1 + n.ring * 0.25);
    });
    // Node-to-node topology: each link comes and goes on its own period.
    this.pair.forEach(([a, b], k) => {
      const from = this.node[a];
      const to = this.node[b];
      this.control.addVectors(from.at, to.at).multiplyScalar(0.58).addScaledVector(this.core, -0.16);
      const on = smooth(0.1, 0.5, Math.sin(time * 0.21 + k * 2.4));
      this.links.set(NODES + k, from.at, this.control, to.at, on * 0.2 * quiet, 0.7);
    });
    // Once separated, the four groups stay connected to each other.
    PAIRS.forEach(([a, b], k) => {
      const from = this.centres[a];
      const to = this.centres[b];
      this.control.addVectors(from, to).multiplyScalar(0.5);
      this.control.z += 1.4;
      this.control.y += k > 3 ? 0.8 : 0;
      this.links.set(NODES + NODE_LINKS + k, from, this.control, to, 0.26 * smooth(0.55, 1, this.state.split) * docked(a) * docked(b), 0.35);
    });
    this.links.commit();

    this.packet.forEach((p, slot) => {
      p.t += p.speed * dt;
      if (p.t >= 1) {
        // Arrivals light the node they reach, then the packet takes another link.
        if (p.link < NODES) this.node[p.link].act = Math.min(1, this.node[p.link].act + 0.7);
        p.t %= 1;
        p.link = (p.link * 7 + slot * 5 + 3) % LINKS;
      }
      this.links.feed(p.link, this.packets, slot);
      const live = p.link < NODES ? docked(this.node[p.link].group) : p.link < NODES + NODE_LINKS ? quiet : smooth(0.6, 1, this.state.split) * docked(PAIRS[p.link - NODES - NODE_LINKS][0]) * docked(PAIRS[p.link - NODES - NODE_LINKS][1]);
      // Links into the kernel run node first, so half the packets travel outwards.
      this.packets.set(slot, slot % 2 ? p.t : 1 - p.t, p.size * lerp(1, 1.3, 1 - quiet), clamp01(live) * 0.95, p.link % 3 === 0 ? 0.6 : 0.05);
    });
    this.packets.commit();
  }

  dispose() {
    disposeTree(this.scene);
  }
}
