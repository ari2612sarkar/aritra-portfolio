import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  FrontSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Object3D,
  type PerspectiveCamera,
  PMREMGenerator,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  type BufferGeometry as Geometry,
  type Texture,
  WebGLRenderer,
} from 'three';

/** Scene colours. Teal is the site's accent; cyan and blue only ever support it. */
export const palette = {
  ground: 0x07090d,
  ink: 0x0d141c,
  teal: 0x2dd4bf,
  cyan: 0x43c6f2,
  blue: 0x3b82f6,
} as const;

/** The one renderer configuration, so live scenes and their stills match. */
export function createRenderer(canvas: HTMLCanvasElement, options: { alpha: boolean; antialias: boolean }) {
  const renderer = new WebGLRenderer({
    canvas,
    ...options,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor(palette.ground, options.alpha ? 0 : 1);
  return renderer;
}

/** Deterministic random numbers, so a scene looks the same on every visit and in its poster. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent easing towards a target. */
export const damp = (from: number, to: number, rate: number, dt: number) => lerp(from, to, 1 - Math.exp(-rate * dt));

/** A dark studio with three coloured softboxes. This is what the glass reflects. */
function studio(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  scene.background = new Color(0x030508);
  const box = new BoxGeometry();
  const panel = (color: number, power: number, at: [number, number, number], size: [number, number, number]) => {
    const mesh = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }));
    mesh.position.set(...at);
    mesh.scale.set(...size);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  panel(0xd2f6ff, 4.2, [1, 7, 2], [6, 2.2, 0.1]);
  panel(palette.teal, 5, [-7, 1.5, 2], [1.4, 6, 0.1]);
  panel(palette.blue, 7, [7, 0, -1.5], [1.6, 7, 0.1]);
  panel(0xcfe6ff, 2.4, [2.5, 1.5, 8], [3, 0.7, 0.1]);
  panel(palette.cyan, 1.2, [0, -7, 1], [8, 3, 0.1]);

  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.035).texture;
  pmrem.dispose();
  scene.traverse((o) => o instanceof Mesh && (o.material as MeshBasicMaterial).dispose());
  box.dispose();
  return texture;
}

export type GlassOptions = {
  /** Transparent shell rather than dark solid glass. */
  clear?: boolean;
  rim?: number;
  rimPower?: number;
  glow?: number;
  /** Reads a per-instance `aAct` attribute that lights individual instances. */
  instanced?: boolean;
  opacity?: number;
};

const BEZIER = /* glsl */ `
  attribute vec3 iA; attribute vec3 iB; attribute vec3 iC;
  vec3 bezier(float t) { float k = 1.0 - t; return k * k * iA + 2.0 * k * t * iC + t * t * iB; }
`;
const MIX_COLOR = /* glsl */ `
  uniform vec3 uTeal; uniform vec3 uBlue;
  vec3 tint(float m) { return mix(uTeal, uBlue, m); }
`;

/** Materials and primitives shared by every scene drawn with one renderer. */
export class Kit {
  readonly env: Texture;
  /** Converts world sizes to pixels for points. Set before each render. */
  readonly pixel = { value: 600 };
  /** Dither against banding. Off for stills, where it only makes the file larger. */
  readonly grain = { value: 0.012 };
  private readonly tints = { uTeal: { value: new Color(palette.teal) }, uBlue: { value: new Color(palette.blue) } };

  readonly renderer: WebGLRenderer;
  /** Fewer triangles and cheaper materials, for phones. */
  readonly lite: boolean;

  constructor(renderer: WebGLRenderer, lite: boolean) {
    this.renderer = renderer;
    this.lite = lite;
    this.env = studio(renderer);
  }

  /** Sizes points for a camera and an output height in pixels. */
  focus(camera: PerspectiveCamera, height: number) {
    this.pixel.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }

  /** Glass: studio reflections, a fresnel rim, and light from inside. */
  glass({ clear, rim = palette.teal, rimPower = 0.55, glow = palette.teal, instanced, opacity }: GlassOptions = {}) {
    const material = new MeshPhysicalMaterial({
      color: clear ? 0x9fdcff : palette.ink,
      metalness: clear ? 0 : 0.45,
      roughness: clear ? 0.08 : 0.24,
      clearcoat: this.lite || clear ? 0 : 1,
      clearcoatRoughness: 0.12,
      envMap: this.env,
      envMapIntensity: clear ? 0.9 : 1.15,
      transparent: Boolean(clear),
      opacity: opacity ?? (clear ? 0.03 : 1),
      depthWrite: !clear,
      side: clear ? DoubleSide : FrontSide,
    });
    const uniforms = {
      uRim: { value: new Color(rim).multiplyScalar(rimPower) },
      uGlow: { value: new Color(glow) },
      uAct: { value: 0 },
    };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nvarying float vAct; varying vec2 vFace;\n${instanced ? 'attribute float aAct;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvAct = ${instanced ? 'aAct' : '0.0'}; vFace = uv;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vAct; varying vec2 vFace;\nuniform vec3 uRim; uniform vec3 uGlow; uniform float uAct;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float fres = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), ${clear ? '4.6' : '3.6'});
          float act = vAct + uAct;
          // Lit cells glow from the middle of each face, like a lamp behind frosted glass.
          float core = 1.0 - smoothstep(0.0, 0.62, length(vFace - 0.5));
          totalEmissiveRadiance += uRim * fres * (1.0 + act) + uGlow * act * (0.06 + 0.2 * core + 0.42 * fres);
          ${clear ? 'diffuseColor.a = min(1.0, diffuseColor.a + fres * 0.34);' : ''}`,
        );
    };
    material.customProgramCacheKey = () => `glass-${clear}-${instanced}`;
    return Object.assign(material, { act: uniforms.uAct });
  }

  private shader(vertexShader: string, fragmentShader: string, uniforms: Record<string, { value: unknown }> = {}) {
    return new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...this.tints, uPixel: this.pixel, uGrain: this.grain, uFade: { value: 1 }, ...uniforms },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
  }

  links(count: number, segments = 26) {
    return new Links(
      count,
      segments,
      this.shader(
        /* glsl */ `${BEZIER}
        attribute vec2 iS; varying vec2 vS; varying float vT;
        void main() {
          vS = iS; vT = position.x;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(bezier(position.x), 1.0);
        }`,
        /* glsl */ `${MIX_COLOR}
        uniform float uFade; varying vec2 vS; varying float vT;
        void main() {
          float ends = smoothstep(0.0, 0.12, vT) * smoothstep(1.0, 0.88, vT);
          gl_FragColor = vec4(tint(vS.y), vS.x * (0.35 + 0.65 * ends) * uFade);
          #include <colorspace_fragment>
        }`,
      ),
    );
  }

  packets(count: number) {
    return new Packets(
      count,
      this.shader(
        /* glsl */ `${BEZIER}
        attribute vec4 iP; varying vec2 vUv; varying vec2 vS;
        void main() {
          float len = 0.055 + iP.y * 0.25;
          vec4 a = modelViewMatrix * vec4(bezier(clamp(iP.x - len, 0.0, 1.0)), 1.0);
          vec4 b = modelViewMatrix * vec4(bezier(clamp(iP.x, 0.0, 1.0)), 1.0);
          vec2 d = b.xy - a.xy; d = length(d) > 0.0001 ? normalize(d) : vec2(1.0, 0.0);
          vec4 p = mix(a, b, position.x + 0.5);
          p.xy += vec2(-d.y, d.x) * position.y * iP.y + d * position.x * iP.y;
          vUv = position.xy + 0.5;
          vS = vec2(iP.z * smoothstep(0.0, 0.08, iP.x) * smoothstep(1.0, 0.92, iP.x), iP.w);
          gl_Position = projectionMatrix * p;
        }`,
        /* glsl */ `${MIX_COLOR}
        uniform float uFade; varying vec2 vUv; varying vec2 vS;
        void main() {
          float across = exp(-pow((vUv.y - 0.5) * 5.2, 2.0));
          float along = pow(vUv.x, 2.2) * smoothstep(1.0, 0.86, vUv.x);
          float head = exp(-pow(length((vUv - vec2(0.86, 0.5)) * vec2(9.0, 5.0)), 2.0));
          float a = (across * along * 0.7 + head) * vS.x;
          gl_FragColor = vec4(mix(tint(vS.y), vec3(0.85, 1.0, 1.0), head * 0.75), a * uFade);
          #include <colorspace_fragment>
        }`,
      ),
    );
  }

  /** Soft round lights: node halos and ground glow. */
  glows(count: number) {
    return new Glows(
      count,
      this.shader(
        /* glsl */ `
        attribute vec3 aS; varying vec2 vS; uniform float uPixel;
        void main() {
          vS = aS.yz;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aS.x * uPixel / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
        /* glsl */ `${MIX_COLOR}
        uniform float uFade; uniform float uGrain; varying vec2 vS;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = pow(max(0.0, 1.0 - d), 2.4) * vS.x * uFade;
          // A little noise keeps wide, faint glows from banding on 8-bit screens.
          a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * uGrain * step(0.002, a);
          gl_FragColor = vec4(tint(vS.y), max(0.0, a));
          #include <colorspace_fragment>
        }`,
      ),
    );
  }

  /** Instanced solids that can be lit one at a time. */
  solids(geometry: Geometry, count: number, options: GlassOptions = {}) {
    return new Solids(geometry, count, this.glass({ ...options, instanced: true }));
  }

  streamMaterial(vertexShader: string, fragmentShader: string, uniforms: Record<string, { value: unknown }>) {
    return this.shader(vertexShader, MIX_COLOR + fragmentShader, uniforms);
  }
}

const dynamic = (count: number, size: number) => {
  const attribute = new InstancedBufferAttribute(new Float32Array(count * size), size);
  attribute.setUsage(DynamicDrawUsage);
  return attribute;
};

/** Many quadratic curves in one draw call. Endpoints can move every frame. */
export class Links extends LineSegments<InstancedBufferGeometry, ShaderMaterial> {
  private readonly attrs;

  constructor(count: number, segments: number, material: ShaderMaterial) {
    const geometry = new InstancedBufferGeometry();
    const t: number[] = [];
    for (let i = 0; i < segments; i++) t.push(i / segments, 0, 0, (i + 1) / segments, 0, 0);
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(t), 3));
    const attrs = { iA: dynamic(count, 3), iB: dynamic(count, 3), iC: dynamic(count, 3), iS: dynamic(count, 2) };
    for (const [name, attribute] of Object.entries(attrs)) geometry.setAttribute(name, attribute);
    geometry.instanceCount = count;
    super(geometry, material);
    this.attrs = attrs;
    this.frustumCulled = false;
  }

  /** `strength` is opacity; `mix` runs from teal to blue. */
  set(i: number, a: Vector3, c: Vector3, b: Vector3, strength: number, mix = 0) {
    a.toArray(this.attrs.iA.array, i * 3);
    b.toArray(this.attrs.iB.array, i * 3);
    c.toArray(this.attrs.iC.array, i * 3);
    this.attrs.iS.setXY(i, strength, mix);
  }

  strength(i: number, value: number) {
    this.attrs.iS.setX(i, value);
    this.attrs.iS.needsUpdate = true;
  }

  commit() {
    for (const attribute of Object.values(this.attrs)) attribute.needsUpdate = true;
  }

  /** Copies curve `i` into a packet slot. */
  feed(i: number, packets: Packets, slot: number) {
    for (const name of ['iA', 'iB', 'iC'] as const) {
      const from = this.attrs[name].array;
      const to = packets.attrs[name].array;
      for (let k = 0; k < 3; k++) to[slot * 3 + k] = from[i * 3 + k];
    }
  }
}

/** Light streaks that travel along curves. */
export class Packets extends Mesh<InstancedBufferGeometry, ShaderMaterial> {
  readonly attrs;

  constructor(count: number, material: ShaderMaterial) {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute(
      'position',
      new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3),
    );
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const attrs = { iA: dynamic(count, 3), iB: dynamic(count, 3), iC: dynamic(count, 3), iP: dynamic(count, 4) };
    for (const [name, attribute] of Object.entries(attrs)) geometry.setAttribute(name, attribute);
    geometry.instanceCount = count;
    super(geometry, material);
    this.attrs = attrs;
    this.material.side = DoubleSide;
    this.frustumCulled = false;
  }

  set(slot: number, t: number, size: number, strength: number, mix = 0) {
    this.attrs.iP.setXYZW(slot, t, size, strength, mix);
  }

  commit() {
    for (const attribute of Object.values(this.attrs)) attribute.needsUpdate = true;
  }
}

export class Glows extends Points<BufferGeometry, ShaderMaterial> {
  private readonly at;
  private readonly look;

  constructor(count: number, material: ShaderMaterial) {
    const geometry = new BufferGeometry();
    const at = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    const look = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', at);
    geometry.setAttribute('aS', look);
    super(geometry, material);
    this.at = at;
    this.look = look;
    this.frustumCulled = false;
  }

  set(i: number, p: Vector3, size: number, strength: number, mix = 0) {
    this.at.setXYZ(i, p.x, p.y, p.z);
    this.look.setXYZ(i, size, strength, mix);
  }

  commit() {
    this.at.needsUpdate = true;
    this.look.needsUpdate = true;
  }
}

const dummy = new Object3D();

export class Solids extends InstancedMesh<Geometry, ReturnType<Kit['glass']>> {
  private readonly act: InstancedBufferAttribute;

  constructor(geometry: Geometry, count: number, material: ReturnType<Kit['glass']>) {
    const own = geometry.clone();
    const act = dynamic(count, 1);
    own.setAttribute('aAct', act);
    super(own, material, count);
    this.act = act;
    this.frustumCulled = false;
  }

  place(i: number, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    this.setMatrixAt(i, dummy.matrix);
  }

  light(i: number, value: number) {
    this.act.setX(i, value);
  }

  commit() {
    this.instanceMatrix.needsUpdate = true;
    this.act.needsUpdate = true;
  }
}

/** Control point for a curve that bows away from the straight line between two points. */
export function bow(a: Vector3, b: Vector3, lift: number, out = new Vector3()) {
  return out.addVectors(a, b).multiplyScalar(0.5).add(new Vector3(0, lift, 0));
}

/** Frees everything a scene allocated on the GPU. */
export function disposeTree(root: Object3D) {
  root.traverse((o) => {
    const mesh = o as Partial<Mesh>;
    mesh.geometry?.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((m) => m.dispose());
    else material?.dispose();
    if (o instanceof InstancedMesh) o.dispose();
  });
}

/** Packets that run along a chosen set of links and report when they arrive. */
export function traffic(kit: Kit, links: Links, count: number, speed: number, size = 0.09) {
  const mesh = kit.packets(count);
  const random = seeded(count * 31);
  const live = Array.from({ length: count }, () => ({ link: -1, t: 0, speed: speed * (0.8 + random() * 0.4), mix: 0 }));
  return {
    mesh,
    /** Sends one packet along a link, if a slot is free. */
    send(link: number, mix = 0) {
      const slot = live.find((p) => p.link < 0);
      if (slot) Object.assign(slot, { link, t: 0, mix });
    },
    step(dt: number, arrive?: (link: number) => void) {
      live.forEach((p, i) => {
        if (p.link < 0) return mesh.set(i, 0, size, 0);
        p.t += p.speed * dt;
        links.feed(p.link, mesh, i);
        mesh.set(i, Math.min(1, p.t), size, 1, p.mix);
        if (p.t < 1) return;
        const done = p.link;
        p.link = -1;
        arrive?.(done);
      });
      mesh.commit();
    },
  };
}
