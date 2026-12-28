import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Camera,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  FrontSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LineSegments,
  LinearSRGBColorSpace,
  Mesh,
  NearestFilter,
  NoBlending,
  NormalBlending,
  Object3D,
  type PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  type BufferGeometry as Geometry,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { getTheme } from '@/lib/theme';
import { looks, type Look, type Role } from '@/three/look';

/** The one renderer configuration, so live scenes and their stills match. */
export function createRenderer(canvas: HTMLCanvasElement, options: { alpha: boolean }) {
  const renderer = new WebGLRenderer({
    canvas,
    ...options,
    // Smooth edges come from Painter, which can turn them on and off as frames allow.
    antialias: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  });
  // Shaders write display colours themselves, so one compiled program serves the canvas and Painter's buffer.
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, options.alpha ? 0 : 1);
  return renderer;
}

/** Linear light to display colour, and dither without a sine. */
export const SHADE = /* glsl */ `
  vec3 srgb(vec3 c) { return mix(1.055 * pow(max(c, 0.0), vec3(0.41666)) - 0.055, 12.92 * c, vec3(lessThanEqual(c, vec3(0.0031308)))); }
  float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }
`;

/**
 * Puts a scene on its canvas. With `samples` it is drawn into a multisampled buffer
 * first and copied across; without, it is drawn straight to the canvas.
 */
export class Painter {
  private readonly renderer: WebGLRenderer;
  private readonly flat = new Scene();
  private readonly eye = new Camera();
  private readonly copy = new ShaderMaterial({
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D uFrom; void main() { gl_FragColor = texelFetch(uFrom, ivec2(gl_FragCoord.xy), 0); }',
    uniforms: { uFrom: { value: null } },
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
  });
  private target?: WebGLRenderTarget;

  constructor(renderer: WebGLRenderer) {
    this.renderer = renderer;
    const sheet = new Mesh(new PlaneGeometry(2, 2), this.copy);
    sheet.frustumCulled = false;
    this.flat.add(sheet);
  }

  /** Compiled along with the scene, so turning smooth edges on later causes no pause. */
  get warm() {
    return [this.flat, this.eye] as const;
  }

  /** `width` and `height` are in device pixels, from the canvas's lower left corner. */
  paint(scene: Scene, camera: PerspectiveCamera, width: number, height: number, samples: number) {
    const { renderer } = this;
    if (!samples) {
      this.release();
      renderer.render(scene, camera);
      return;
    }
    const w = Math.max(width, this.target?.width ?? 0);
    const h = Math.max(height, this.target?.height ?? 0);
    this.target ??= new WebGLRenderTarget(w, h, { samples, magFilter: NearestFilter, minFilter: NearestFilter });
    if (this.target.width !== w || this.target.height !== h) this.target.setSize(w, h);
    this.target.viewport.set(0, 0, width, height);
    this.target.scissor.set(0, 0, width, height);
    this.target.scissorTest = true;
    renderer.setRenderTarget(this.target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    this.copy.uniforms.uFrom.value = this.target.texture;
    renderer.render(this.flat, this.eye);
  }

  /**
   * How long the graphics card takes over what `draw` asks of it, in milliseconds. It waits
   * without blocking the page, and takes the best of three so other work does not count.
   */
  async time(draw: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const once = () =>
      new Promise<number>((resolve) => {
        const start = performance.now();
        draw();
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        // Messages come back within microseconds; nested timers are held to 4 ms.
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => {
          const spent = performance.now() - start;
          const waiting = fence && !gl.isContextLost() && gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED;
          if (waiting && spent < 400) return port2.postMessage(0);
          gl.deleteSync(fence);
          port1.close();
          resolve(spent);
        };
        port2.postMessage(0);
      });
    // The first one pays for set-up the driver put off.
    await once();
    return Math.min(await once(), await once(), await once());
  }

  private release() {
    this.target?.dispose();
    this.target = undefined;
  }

  dispose() {
    this.release();
    disposeTree(this.flat);
  }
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

export type GlassOptions = {
  /** Transparent shell rather than a solid part. */
  clear?: boolean;
  rim?: Role;
  rimPower?: number;
  /** How much light gathers along the edges of faces. Lower for large thin plates. */
  bevel?: number;
  /** Reads a per-instance `aAct` attribute that lights individual instances. */
  instanced?: boolean;
};

const GLASS_VERTEX = /* glsl */ `
  #ifdef LIT
    attribute float aAct;
  #endif
  varying vec3 vAt; varying vec3 vN; varying vec2 vFace; varying float vAct;
  void main() {
    vec4 p = vec4(position, 1.0);
    vec3 n = normal;
    #ifdef USE_INSTANCING
      mat3 m = mat3(instanceMatrix);
      n = m * (n / max(vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2])), 1e-8));
      p = instanceMatrix * p;
    #endif
    vAct = 0.0;
    #ifdef LIT
      vAct = aAct;
    #endif
    p = modelMatrix * p;
    vAt = p.xyz;
    vN = mat3(modelMatrix) * n;
    vFace = uv;
    gl_Position = projectionMatrix * viewMatrix * p;
  }
`;

/**
 * Glass and ceramic without a lighting engine. The studio is three rectangles
 * worked out in the shader, which costs a fraction of an environment map, needs
 * no set-up, and changes colour with the theme.
 */
const GLASS_FRAGMENT = /* glsl */ `${SHADE}
  uniform vec3 uBody, uRim, uGlow, uKey, uLeft, uRight, uGround, uLamp, uLampTint, uInner;
  uniform float uRimPower, uBevel, uAct, uFade, uPaper, uLampPower, uInnerPower;
  uniform vec2 uFog;
  varying vec3 vAt; varying vec3 vN; varying vec2 vFace; varying float vAct;

  // One softbox as it appears reflected along r.
  float softbox(vec3 r, vec3 dir, vec2 size, float blur) {
    vec3 side = normalize(cross(vec3(0.0, 0.0, 1.0), dir));
    vec2 at = abs(vec2(dot(r, side), dot(r, cross(dir, side))));
    float ahead = dot(r, dir);
    vec2 edge = 1.0 - smoothstep(size - blur, size + blur, at / max(ahead, 0.001));
    return edge.x * edge.y * step(0.0, ahead);
  }

  void main() {
    vec3 eye = cameraPosition - vAt;
    float away = length(eye);
    vec3 v = eye / away;
    vec3 n = normalize(vN);
    #ifdef CLEAR
      n = gl_FrontFacing ? n : -n;
    #endif
    vec3 r = reflect(-v, n);
    float edge = pow(1.0 - min(1.0, abs(dot(n, v))), RIM);
    float act = vAct + uAct;
    // Working parts glow from the middle of each face, like a lamp behind frosted glass.
    float core = 1.0 - smoothstep(0.0, 0.62, length(vFace - 0.5));

    // Polished faces stay dark in the middle and gather light towards their edges.
    vec2 rim2 = abs(vFace - 0.5);
    float close = max(rim2.x, rim2.y);
    float bevel = smoothstep(0.36, 0.49, close) * uBevel;
    float bloom = smoothstep(0.0, 0.5, close) * uBevel;

    vec3 studio = uKey * softbox(r, vec3(0.139, 0.944, 0.299), vec2(0.72, 0.34), 0.2)
      + uLeft * softbox(r, vec3(-0.942, 0.202, 0.269), vec2(0.8, 0.3), 0.22)
      + uRight * softbox(r, vec3(0.978, 0.03, -0.209), vec2(0.85, 0.34), 0.24)
      + 0.04 * (uLeft * max(0.0, -r.x) + uRight * max(0.0, r.x) + uKey * max(0.0, r.y));

    vec3 l = uLamp - vAt;
    float gap = dot(l, l);
    l /= sqrt(gap);
    float lamp = uLampPower / (1.0 + gap * 0.05);
    float shine = pow(max(0.0, dot(n, normalize(l + v))), 140.0);
    vec3 q = uInner - vAt;
    float gapInner = dot(q, q);
    float depth = uInnerPower * exp(-gapInner * 0.42);
    float inner = depth * max(0.0, dot(n, q) / sqrt(gapInner));

    #ifdef CLEAR
      vec3 color = mix(uRim * (0.4 + uRimPower + act) + studio * 0.6, uRim, uPaper);
      float a = (mix(0.004, 0.012, uPaper) + edge * 0.3 + dot(studio, vec3(mix(0.018, 0.04, uPaper))) + act * 0.05 + shine * lamp * 0.1) * uFade;
      gl_FragColor = vec4(mix(1.0 - exp(-color * 1.3), color, uPaper), min(1.0, a));
    #else
      float up = n.y * 0.5 + 0.5;
      vec3 night = uBody * (0.4 + 0.6 * up)
        + studio * (0.018 + 0.62 * bevel + 0.5 * edge)
        + uLampTint * lamp * (0.014 * max(0.0, dot(n, l)) + 0.16 * shine)
        + uGlow * inner * 1.2
        + uRim * uRimPower * (0.75 * edge + 0.22 * bevel + 0.02 * bloom * bloom) * (1.0 + act)
        + uGlow * act * (0.05 + 0.34 * core + 0.1 * bevel + 0.5 * edge);
      vec3 day = mix(uBody, uGlow, clamp(act * (0.6 + 0.4 * core) + depth * 0.75, 0.0, 1.0));
      // Daylight from the upper left: clear tops, full colour in front, deep green in the shade.
      float sun = 0.5 * up + 0.5 * max(0.0, dot(n, vec3(-0.35, 0.62, 0.7)));
      day *= mix(vec3(0.34, 0.47, 0.4), vec3(1.12), smoothstep(0.05, 0.95, sun));
      day += studio * (0.22 + 0.7 * edge) * (1.0 - 0.4 * min(1.0, act)) + shine * lamp * 0.2;
      day = mix(day, uRim, min(0.85, edge * (0.35 + uRimPower * 0.75)));
      vec3 color = mix(1.0 - exp(-night * 1.3), day, uPaper);
      gl_FragColor = vec4(mix(color, uGround, smoothstep(uFog.x, uFog.y, away)), 1.0);
    #endif
    gl_FragColor.rgb = srgb(gl_FragColor.rgb);
  }
`;

const BEZIER = /* glsl */ `
  attribute vec3 iA; attribute vec3 iB; attribute vec3 iC;
  vec3 bezier(float t) { float k = 1.0 - t; return k * k * iA + 2.0 * k * t * iC + t * t * iB; }
`;
const MIX_COLOR = /* glsl */ `${SHADE}
  uniform vec3 uPrimary; uniform vec3 uThird; uniform vec3 uHot; uniform float uInk; uniform float uPaper;
  vec3 tint(float m) { return mix(uPrimary, uThird, m); }
`;

/** Materials and primitives shared by every scene drawn with one renderer. */
export class Kit {
  /** Converts world sizes to pixels for points. Set before each render. */
  readonly pixel = { value: 600 };
  /** Dither against banding. Off for stills, where it only makes the file larger. */
  readonly grain = { value: 0.012 };
  /** One moving lamp, and a light inside the scene that shows between its parts. */
  readonly lamp = { value: new Vector3(0, 2, 5) };
  readonly lampPower = { value: 1 };
  readonly inner = { value: new Vector3() };
  readonly innerPower = { value: 0 };
  /** Distance at which parts begin to sink into the ground colour, and where they are gone. */
  readonly fog = { value: new Vector2(1e4, 2e4) };

  readonly renderer: WebGLRenderer;
  /** Fewer triangles, for phones. */
  readonly lite: boolean;

  /** Colours by role. Materials hold these objects, so relighting changes them in place. */
  private readonly tint = {
    primary: new Color(),
    second: new Color(),
    third: new Color(),
    ground: new Color(),
    body: new Color(),
    base: new Color(),
    glow: new Color(),
    hot: new Color(),
    key: new Color(),
    left: new Color(),
    right: new Color(),
  };
  private readonly paper = { value: 0 };
  private readonly ink = { value: 1 };
  /** Materials that add light on a dark ground and cover it on a pale one. */
  private readonly inks = new Set<ShaderMaterial>();

  constructor(renderer: WebGLRenderer, lite: boolean, look: Look = looks[getTheme()]) {
    this.renderer = renderer;
    this.lite = lite;
    this.wear(look);
  }

  /** Relights everything for a theme. Only uniforms and blending change, so nothing is recompiled. */
  wear(look: Look) {
    const { tint } = this;
    for (const role of ['primary', 'second', 'third', 'ground', 'body', 'base', 'glow', 'hot'] as const) tint[role].set(look[role]);
    for (const box of ['key', 'left', 'right'] as const) tint[box].set(look[box][0]).multiplyScalar(look[box][1]);
    this.paper.value = look.paper;
    this.ink.value = look.ink;
    this.inks.forEach((material) => (material.blending = look.paper ? NormalBlending : AdditiveBlending));
  }

  /** Sizes points for a camera and an output height in pixels. */
  focus(camera: PerspectiveCamera, height: number) {
    this.pixel.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }

  /** Uniforms any scene material may use. */
  private common() {
    const { tint } = this;
    return {
      uPrimary: { value: tint.primary },
      uThird: { value: tint.third },
      uHot: { value: tint.hot },
      uGround: { value: tint.ground },
      uInk: this.ink,
      uPaper: this.paper,
      uPixel: this.pixel,
      uGrain: this.grain,
    };
  }

  /** Solid parts, or a clear shell. `act` lights the whole mesh; `fade` thins a shell out. */
  glass({ clear, rim = 'primary', rimPower = 0.55, bevel = 1, instanced }: GlassOptions = {}) {
    const { tint } = this;
    const act = { value: 0 };
    const fade = { value: 1 };
    const material = new ShaderMaterial({
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_FRAGMENT,
      defines: { RIM: clear ? '4.2' : '4.4', ...(clear && { CLEAR: '' }), ...(instanced && { LIT: '' }) },
      uniforms: {
        ...this.common(),
        uBody: { value: rim === 'third' ? tint.base : tint.body },
        uRim: { value: tint[rim] },
        uGlow: { value: tint.glow },
        uKey: { value: tint.key },
        uLeft: { value: tint.left },
        uRight: { value: tint.right },
        uLampTint: { value: tint.second },
        uLamp: this.lamp,
        uLampPower: this.lampPower,
        uInner: this.inner,
        uInnerPower: this.innerPower,
        uFog: this.fog,
        uRimPower: { value: rimPower },
        uBevel: { value: bevel },
        uAct: act,
        uFade: fade,
      },
      transparent: Boolean(clear),
      depthWrite: !clear,
      side: clear ? DoubleSide : FrontSide,
    });
    return Object.assign(material, { act, fade });
  }

  /**
   * The ground behind a scene: one opaque pass, drawn before anything else. It is all
   * slow gradients, so `ground(at)` runs on a coarse grid and pixels only blend between
   * its points. Worked out per pixel, it cost more than everything standing on it.
   */
  backdrop(ground: string, uniforms: Record<string, { value: unknown }>) {
    const mesh = new Mesh(
      new PlaneGeometry(2, 2, 48, 30),
      new ShaderMaterial({
        vertexShader: `${MIX_COLOR} uniform vec3 uGround; varying vec3 vColor;\n${ground}
        void main() { vColor = srgb(ground(position.xy)); gl_Position = vec4(position.xy, 1.0, 1.0); }`,
        fragmentShader: `${SHADE} uniform float uGrain; varying vec3 vColor;
        void main() { gl_FragColor = vec4(vColor + dither(gl_FragCoord.xy) * uGrain, 1.0); }`,
        uniforms: { ...this.common(), ...uniforms },
        depthTest: false,
        depthWrite: false,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = -1;
    return mesh;
  }

  private shader(vertexShader: string, fragmentShader: string, uniforms: Record<string, { value: unknown }> = {}) {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...this.common(), uFade: { value: 1 }, ...uniforms },
      transparent: true,
      depthWrite: false,
      blending: this.paper.value ? NormalBlending : AdditiveBlending,
    });
    this.inks.add(material);
    material.addEventListener('dispose', () => this.inks.delete(material));
    return material;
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
          gl_FragColor = vec4(tint(vS.y), vS.x * (0.35 + 0.65 * ends) * uFade * uInk * (1.0 + uPaper * 0.7));
          gl_FragColor.rgb = srgb(gl_FragColor.rgb);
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
          gl_FragColor = vec4(mix(tint(vS.y), uHot, head * 0.75), a * uFade * uInk);
          gl_FragColor.rgb = srgb(gl_FragColor.rgb);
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
${MIX_COLOR}
        attribute vec3 aS; varying float vS; varying vec3 vTint; uniform float uPixel;
        void main() {
          vS = aS.y;
          vTint = srgb(tint(aS.z));
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aS.x * uPixel / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
        /* glsl */ `${SHADE}
        uniform float uFade, uGrain, uInk, uPaper; varying float vS; varying vec3 vTint;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float a = pow(1.0 - d, 2.4) * vS * uFade * uInk * (1.0 - uPaper * 0.35);
          // A little noise keeps wide, faint glows from banding on 8-bit screens.
          a += dither(gl_FragCoord.xy) * uGrain * step(0.002, a);
          gl_FragColor = vec4(vTint, max(0.0, a));
        }`,
      ),
    );
  }

  /** Instanced solids that can be lit one at a time. */
  solids(geometry: Geometry, count: number, options: GlassOptions = {}) {
    return new Solids(geometry, count, this.glass({ ...options, instanced: true }));
  }

  streamMaterial(vertexShader: string, fragmentShader: string, uniforms: Record<string, { value: unknown }>) {
    return this.shader(MIX_COLOR + vertexShader, MIX_COLOR + fragmentShader, uniforms);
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

  /** `strength` is opacity; `mix` runs from the primary role to the third. */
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
