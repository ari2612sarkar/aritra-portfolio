import { stop3D } from '@/lib/live3d';

type Step = (time: number, dt: number) => void;

/** Phones and tablets: fewer triangles, no antialiasing, 30 frames a second. */
export const lite = window.matchMedia('(pointer: coarse), (max-width: 767px)').matches;

const LEVELS = [
  { dpr: 0.8, density: 0.3 },
  { dpr: 1, density: 0.5 },
  { dpr: 1.4, density: 0.75 },
  { dpr: 1.75, density: 1 },
];
/** One judgement covers this many frames, or this much time when frames are slow. */
const SAMPLE = 45;
const SAMPLE_MS = 1200;
const SLOW = 1000 / 42;
const HOPELESS = 1000 / 14;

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

  constructor() {
    document.addEventListener('visibilitychange', () => this.sync());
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
    if (lite && elapsed < 1000 / 30 - 3) return;
    this.drawn = now;
    const dt = Math.min(0.05, Math.max(0, elapsed / 1000));
    this.time += dt;
    this.steps.forEach((step) => step(this.time, dt));
  };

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
    else if (average > SLOW && this.level > 0) {
      this.level = average > HOPELESS ? 0 : this.level - 1;
      this.watchers.forEach((watcher) => watcher());
    }
  }
}

export const loop = new Loop();
