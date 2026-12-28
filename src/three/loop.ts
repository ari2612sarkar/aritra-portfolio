import { stop3D } from '@/lib/live3d';

type Step = (time: number, dt: number) => void;

/** Phones and tablets: fewer triangles, and full frame rate only while they are being touched. */
export const lite = window.matchMedia('(pointer: coarse), (max-width: 767px)').matches;

const LEVELS = [
  { dpr: 0.75, density: 0.35 },
  { dpr: 1, density: 0.6 },
  { dpr: 1.25, density: 0.85 },
  { dpr: 1.5, density: 1 },
];
/** Screens faster than 90 Hz draw every second frame; the difference is heat, not smoothness. */
const GAP = 10;
const RESTING_GAP = 30;
const RESTING_AFTER = 500;
/** One judgement covers this many frames, or this much time when frames are slow. */
const SAMPLE = 30;
const SAMPLE_MS = 700;
const SLOW = 1000 / 50;
/** At the lowest quality, a still looks better than anything slower than this. */
const HOPELESS = 1000 / 22;

/**
 * The only animation loop. It stops when nothing on screen needs it or the tab is
 * hidden, and trades sharpness and particle count for speed when frames run slow.
 */
class Loop {
  /** Starts where the hero's still image was taken, so the handover is not a jump. */
  private time = 21;
  private level = lite ? 2 : 3;
  private readonly steps = new Set<Step>();
  private readonly watchers = new Set<() => void>();
  private frame = 0;
  private seen = 0;
  private drawn = 0;
  private total = 0;
  private count = 0;
  private settling = true;
  private touched = 0;
  /** Average before the first step down, and whether stepping down turned out not to help. */
  private before = 0;
  private paced = false;

  constructor() {
    document.addEventListener('visibilitychange', () => this.sync());
    if (!lite) return;
    const touch = () => (this.touched = performance.now());
    window.addEventListener('scroll', touch, { passive: true });
    window.addEventListener('touchmove', touch, { passive: true });
  }

  get dpr() {
    return Math.min(window.devicePixelRatio || 1, LEVELS[this.level].dpr);
  }

  get density() {
    return LEVELS[this.level].density;
  }

  add(step: Step) {
    this.steps.add(step);
    this.sync();
  }

  remove(step: Step) {
    this.steps.delete(step);
    this.sync();
  }

  onQuality(watcher: () => void) {
    this.watchers.add(watcher);
    return () => void this.watchers.delete(watcher);
  }

  private sync() {
    const run = this.steps.size > 0 && !document.hidden;
    if (run === Boolean(this.frame)) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!run) return;
    // Frames right after a start include shader compilation, so they are not judged.
    this.settling = true;
    this.count = 0;
    this.total = 0;
    this.seen = this.drawn = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    this.judge(now - this.seen);
    this.seen = now;
    const elapsed = now - this.drawn;
    if (elapsed < (lite && now - this.touched > RESTING_AFTER ? RESTING_GAP : GAP)) return;
    this.drawn = now;
    const dt = Math.min(0.05, Math.max(0, elapsed / 1000));
    this.time += dt;
    this.steps.forEach((step) => step(this.time, dt));
  };

  private setLevel(level: number) {
    this.level = level;
    this.watchers.forEach((watcher) => watcher());
  }

  private judge(delta: number) {
    if (delta > 1500) return;
    this.count++;
    this.total += delta;
    if (this.count < SAMPLE && this.total < SAMPLE_MS) return;
    const average = this.total / this.count;
    this.count = 0;
    this.total = 0;
    if (this.settling) this.settling = false;
    else if (average > HOPELESS && this.level === 0) stop3D();
    else if (average > SLOW && this.level > 0 && !this.paced) {
      this.before ||= average;
      this.setLevel(average > HOPELESS ? 0 : this.level - 1);
    } else if (average > this.before * 0.9 && this.before && this.level === 0 && !this.paced) {
      // Far less work and no faster: the display or a power saver sets the pace, so give the detail back.
      this.paced = true;
      if (average < HOPELESS) this.setLevel(1);
    }
  }
}

export const loop = new Loop();
