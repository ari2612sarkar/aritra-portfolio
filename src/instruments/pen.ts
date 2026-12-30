/** A point in CSS pixels from the drawing's top left corner. */
export type Vec = readonly [x: number, y: number];
export type Curve = (at: number) => Vec;

export const TAU = Math.PI * 2;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before `from`, 1 after `to`, eased between them. */
export const during = (from: number, to: number, v: number) => {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
export const mixVec = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Deterministic random numbers, so a drawing looks the same on every visit. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A curve that leaves and arrives horizontally, or vertically with `upright`. */
export function flow([ax, ay]: Vec, [bx, by]: Vec, upright = false): Curve {
  const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
  const c: [Vec, Vec] = upright ? [[ax, my], [bx, my]] : [[mx, ay], [mx, by]];
  return (t) => {
    const u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [k[0] * ax + k[1] * c[0][0] + k[2] * c[1][0] + k[3] * bx, k[0] * ay + k[1] * c[0][1] + k[2] * c[1][1] + k[3] * by];
  };
}

const NAMES = {
  ground: '--surface',
  raised: '--surface-raised',
  text: '--text-primary',
  soft: '--text-secondary',
  quiet: '--text-tertiary',
  accent: '--accent',
  warm: '--accent-warm',
  hot: '--hot',
} as const;
export type Ink = Record<keyof typeof NAMES, string>;

/** The page's own colours, read again whenever the theme changes. All are hex, which the build may shorten. */
export function readInk(): Ink {
  const style = getComputedStyle(document.documentElement);
  const hex = (name: string) => {
    const value = style.getPropertyValue(name).trim();
    return value.length === 4 ? value.replace(/[^#]/g, '$&$&') : value;
  };
  return Object.fromEntries(Object.entries(NAMES).map(([key, name]) => [key, hex(name)])) as Ink;
}

type Stroke = { width?: number; alpha?: number; dash?: number[]; offset?: number };
type Label = { size?: number; color?: string; align?: CanvasTextAlign; alpha?: number; weight?: number };

/** The few marks every project drawing is made of, so that very different pictures share one hand. */
export class Pen {
  readonly ctx: CanvasRenderingContext2D;
  ink: Ink;
  w = 0;
  h = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.ink = readInk();
  }

  private stroke(color: string, { width = 1, alpha = 1, dash, offset = 0 }: Stroke) {
    const { ctx } = this;
    if (alpha <= 0.004) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash ?? []);
    ctx.lineDashOffset = offset;
    ctx.stroke();
  }

  line(points: readonly Vec[], color: string, style: Stroke = {}) {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    this.stroke(color, style);
  }

  /** Part of a curve, from one share of its length to another. */
  trace(curve: Curve, color: string, style: Stroke & { from?: number; to?: number; steps?: number } = {}) {
    const { from = 0, to = 1, steps = 28 } = style;
    if (to <= from) return;
    const n = Math.max(2, Math.ceil(steps * (to - from)));
    this.line(Array.from({ length: n + 1 }, (_, i) => curve(lerp(from, to, i / n))), color, style);
  }

  dot([x, y]: Vec, r: number, color: string, alpha = 1) {
    if (alpha <= 0.004 || r <= 0) return;
    const { ctx } = this;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  ring([x, y]: Vec, r: number, color: string, style: Stroke & { from?: number; to?: number } = {}) {
    if (r <= 0) return;
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, style.from ?? 0, style.to ?? TAU);
    this.stroke(color, style);
  }

  bar(x: number, y: number, w: number, h: number, color: string, alpha = 1) {
    if (alpha <= 0.004 || w <= 0) return;
    this.ctx.globalAlpha = Math.min(1, alpha);
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }

  /** A panel with two corners cut, the outline used across the site. */
  plate(x: number, y: number, w: number, h: number, style: Stroke & { stroke?: string; fill?: string; fillAlpha?: number; cut?: number }) {
    const { ctx } = this;
    const c = style.cut ?? 9;
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + c);
    ctx.closePath();
    if (style.fill) {
      ctx.globalAlpha = style.fillAlpha ?? 1;
      ctx.fillStyle = style.fill;
      ctx.fill();
    }
    if (style.stroke) this.stroke(style.stroke, style);
  }

  label(text: string, [x, y]: Vec, { size = 11, color = this.ink.quiet, align = 'left', alpha = 1, weight = 400 }: Label = {}) {
    if (alpha <= 0.004) return;
    const { ctx } = this;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  }

  glow([x, y]: Vec, r: number, alpha: number, color = this.ink.warm) {
    if (alpha <= 0.004) return;
    const { ctx } = this;
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, `${color}00`);
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

/** What the visitor is doing over the project: position as a share of the drawing, and how present they are. */
export type Hover = { x: number; y: number; on: number };

/**
 * One project's drawing. `layout` runs when the size changes and returns the function that paints a
 * frame. `poster` is the moment shown when nothing may move.
 */
export type Drawing = {
  poster: number;
  layout: (w: number, h: number) => (pen: Pen, time: number, hover: Hover) => void;
};
