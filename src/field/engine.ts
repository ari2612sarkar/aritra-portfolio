import type { Theme } from '@/lib/theme';
import { FORMS, type Form } from '@/field/forms';
import { fragment, vertex } from '@/field/shaders';

/** Distance of the eye when the plane at z = 0 is exactly two units high. */
const FAR = 1 / Math.tan((35 * Math.PI) / 360);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Eases towards a target at the same speed whatever the frame rate. */
export const damp = (from: number, to: number, rate: number, dt: number) => lerp(to, from, Math.exp(-rate * dt));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Ink = { cool: string; warm: string; hot: string; paper: 0 | 1 };
/** Light on black, or ink on paper. */
const INKS: Record<Theme, Ink> = {
  dark: { cool: '#a81c0c', warm: '#ff5a24', hot: '#ffd9a8', paper: 0 },
  light: { cool: '#6f9a7e', warm: '#17643f', hot: '#07311d', paper: 1 },
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Where a shape sits, in units of half the screen's height, how strong it is, and how it is turned. */
export type Placed = { form: Form; x: number; y: number; scale: number; level: number; pitch: number; yaw: number; roll?: number };
export type Dock = { x: number; y: number; scale: number; level: number };

/** Rotation about x, then y, then z, column by column. */
function turn({ pitch, yaw, roll = 0 }: Placed, out: Float32Array) {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw), Math.cos(roll), Math.sin(roll)];
  out[0] = cz * cy;
  out[1] = sz * cy;
  out[2] = -sy;
  out[3] = cz * sy * sx - sz * cx;
  out[4] = sz * sy * sx + cz * cx;
  out[5] = cy * sx;
  out[6] = cz * sy * cx + sz * sx;
  out[7] = sz * sy * cx - cz * sx;
  out[8] = cy * cx;
  return out;
}

/** Deterministic, so the field looks the same on every visit and in its stills. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * One WebGL context, one program and one draw call for the whole page. It knows nothing about
 * the page: `field/mount.ts` decides what it shows.
 */
export class Field {
  readonly canvas: HTMLCanvasElement;
  aspect = 1;
  from: Placed = { form: 'core', x: 0, y: 0, scale: 1, level: 1, pitch: 0, yaw: 0 };
  to: Placed = this.from;
  mix = 0;
  /** How far the page has scrolled, in screens. Only the loose particles use it. */
  drift = 0;
  docks: Dock[] = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, scale: 0.3, level: 1 }));
  pointer = { x: 0, y: 0, strength: 0 };
  sway = { x: 0, y: 0 };

  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly at: Record<string, WebGLUniformLocation | null> = {};
  private readonly buffer: WebGLBuffer;
  private readonly count: number;
  private readonly turns = [new Float32Array(9), new Float32Array(9)];
  private readonly dockData = new Float32Array(16);
  private shown: number;
  private pixels = 1;
  private paper = 0;

  constructor(canvas: HTMLCanvasElement, count: number) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 is not available');
    this.canvas = canvas;
    this.gl = gl;
    this.count = this.shown = count;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    this.program = program;

    const random = seeded(29);
    const seeds = Float32Array.from({ length: count * 7 }, random);
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
  }

  /** Waits for the program without holding up the page, where the driver can compile in parallel. */
  async compiled() {
    const { gl, program } = this;
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    if (parallel) {
      while (!gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16));
    }
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'The field could not be compiled');
    gl.useProgram(program);
  }

  wear(theme: Theme) {
    const { gl } = this;
    const ink = INKS[theme];
    gl.useProgram(this.program);
    gl.uniform3fv(this.loc('uCool'), rgb(ink.cool));
    gl.uniform3fv(this.loc('uWarm'), rgb(ink.warm));
    gl.uniform3fv(this.loc('uHot'), rgb(ink.hot));
    this.paper = ink.paper;
    gl.uniform1f(this.loc('uPaper'), ink.paper);
    gl.blendFunc(gl.ONE, ink.paper ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
  }

  resize(width: number, height: number, dpr: number) {
    const w = Math.max(1, Math.round(width * dpr));
    const h = Math.max(1, Math.round(height * dpr));
    this.aspect = width / height;
    // Particles keep their size relative to the screen, between a phone and a large monitor.
    this.pixels = dpr * Math.min(1.5, Math.max(0.85, height / 900));
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
  }

  density(share: number) {
    this.shown = Math.round(this.count * share);
  }

  draw(time: number) {
    const { gl, from, to, pointer, sway } = this;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(this.loc('uTime'), time);
    gl.uniform1f(this.loc('uAspect'), this.aspect);
    gl.uniform1f(this.loc('uPixels'), this.pixels * (this.paper ? 1.08 : 1));
    gl.uniform1f(this.loc('uFar'), FAR);
    gl.uniform1f(this.loc('uDrift'), this.drift);
    gl.uniform1f(this.loc('uMix'), this.mix);
    gl.uniform1i(this.loc('uFrom'), FORMS.indexOf(from.form));
    gl.uniform1i(this.loc('uTo'), FORMS.indexOf(to.form));
    gl.uniform4f(this.loc('uPlaceFrom'), from.x, from.y, from.scale, from.level);
    gl.uniform4f(this.loc('uPlaceTo'), to.x, to.y, to.scale, to.level);
    gl.uniformMatrix3fv(this.loc('uTurnFrom'), false, turn(from, this.turns[0]));
    gl.uniformMatrix3fv(this.loc('uTurnTo'), false, turn(to, this.turns[1]));
    this.docks.forEach((d, i) => this.dockData.set([d.x, d.y, d.scale, d.level], i * 4));
    gl.uniform4fv(this.loc('uDock'), this.dockData);
    gl.uniform3f(this.loc('uPointer'), pointer.x, pointer.y, pointer.strength);
    gl.uniform2f(this.loc('uSway'), sway.x, sway.y);
    gl.drawArrays(gl.POINTS, 0, this.shown);
  }

  /**
   * How long the graphics card takes over one frame, in milliseconds. It waits without blocking
   * the page, and takes the best of three so other work does not count.
   */
  async cost(draw: () => void) {
    const { gl } = this;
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

  dispose() {
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.program);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private loc(name: string) {
    return (this.at[name] ??= this.gl.getUniformLocation(this.program, name));
  }
}
