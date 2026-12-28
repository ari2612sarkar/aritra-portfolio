import { stop3D } from '@/lib/live3d';

type Step = (time: number, dt: number) => void;

/** Phones and tablets: fewer triangles, and full frame rate only while they are being touched. */
export const lite = window.matchMedia('(pointer: coarse), (max-width: 767px)').matches;

/** Pixels per CSS pixel when nothing is held back. Beyond 1.5 the difference no longer shows. */
const NATIVE = Math.min(window.devicePixelRatio || 1, 1.5);
/** Only screens this coarse show jagged edges, so only they are ever offered smoothing. */
const COARSE = window.devicePixelRatio < 1.5;

/** `scale` is resolution, `density` the share of particles, `samples` edge smoothing. */
const LEVELS = [
  { scale: 0.6, density: 0.35, samples: 0 },
  { scale: 0.72, density: 0.5, samples: 0 },
  { scale: 0.85, density: 0.75, samples: 0 },
  { scale: 1, density: 0.9, samples: 0 },
  { scale: 1, density: 1, samples: COARSE ? 4 : 0 },
];
const TOP = lite ? 2 : LEVELS.length - 1;
/** Drawing work at each level, relative to level 3. Smoothing doubles it. */
const work = (level: number) => LEVELS[level].scale ** 2 * (LEVELS[level].samples ? 2 : 1);
/**
 * Drawing time a frame may take, out of 16.7 ms. On a laptop the rest goes to the page, which has
 * several times a phone's pixels to put together as well.
 */
const BUDGET = lite ? 12 : 7;

/** Screens faster than 90 Hz draw every second frame; the difference is heat, not smoothness. */
const GAP = 10;
/** With nobody at the controls, phones and machines short of full quality draw at 30 a second. */
const RESTING_GAP = 30;
const RESTING_AFTER = lite ? 500 : 2500;
/** One judgement covers this many frames, or this much time when frames are slow. */
const SAMPLE = 40;
const SAMPLE_MS = 700;
/** Below 55 a second twice running, or below 36 once, quality drops. */
const SLOW = 1000 / 55;
const BAD = 1000 / 36;
/** At the lowest quality, a still looks better than anything slower than this. */
const HOPELESS = 1000 / 22;
/** Smooth running needed before trying a higher level. Each try that fails triples it, and the third ends them. */
const PATIENCE = 5000;
const TRIAL = 12000;
const TRIES = 3;

/**
 * The only 3D loop. It stops when nothing on screen needs it or the tab is hidden,
 * and holds the frame rate by trading resolution, edge smoothing and particles.
 *
 * Quality starts where a timed frame says it can, falls quickly when frames run
 * slow, and rises one step at a time, while nothing is moving, when a fresh
 * measurement shows there is room. Failed rises get rarer, so it cannot flicker.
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
  private strikes = 0;
  /** Smooth time since the last change, how much a rise needs, and tries that failed. */
  private smooth = 0;
  private patience = PATIENCE;
  private failures = 0;
  private raised = -Infinity;
  private probing = false;
  /** Average before the first step down, and whether stepping down turned out not to help. */
  private before = 0;
  private paced = false;
  /** Times one frame of the main scene on the graphics card, in milliseconds, if it is in full view. */
  probe?: () => Promise<number | undefined>;

  constructor() {
    document.addEventListener('visibilitychange', () => this.sync());
    const touch = () => (this.touched = performance.now());
    for (const kind of lite ? ['scroll', 'touchmove'] : ['scroll', 'pointermove', 'keydown']) {
      window.addEventListener(kind, touch, { passive: true });
    }
  }

  get dpr() {
    return NATIVE * LEVELS[this.level].scale;
  }

  get density() {
    return LEVELS[this.level].density;
  }

  get samples() {
    return LEVELS[this.level].samples;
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

  /** Picks the first level from what one frame costs, before anyone sees it run. */
  async start() {
    const cost = await this.probe?.();
    if (cost === undefined) return;
    const full = cost / work(this.level);
    let level = TOP;
    while (level > 0 && full * work(level) > BUDGET) level--;
    if (level !== this.level) this.setLevel(level);
  }

  private sync() {
    const run = this.steps.size > 0 && !document.hidden;
    if (run === Boolean(this.frame)) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!run) return;
    // Frames right after a start include set-up work, so they are not judged.
    this.settling = true;
    this.count = 0;
    this.total = 0;
    this.seen = this.drawn = performance.now();
    this.touched = Math.max(this.touched, this.seen);
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const resting = now - this.touched > RESTING_AFTER && (lite || this.level < 3);
    this.judge(now - this.seen, resting);
    this.seen = now;
    const elapsed = now - this.drawn;
    if (elapsed < (resting ? RESTING_GAP : GAP)) return;
    this.drawn = now;
    const dt = Math.min(0.05, Math.max(0, elapsed / 1000));
    this.time += dt;
    this.steps.forEach((step) => step(this.time, dt));
  };

  private setLevel(level: number) {
    this.level = level;
    this.smooth = 0;
    this.strikes = 0;
    this.settling = true;
    this.watchers.forEach((watcher) => watcher());
  }

  private judge(delta: number, resting: boolean) {
    if (delta > 1500) return;
    this.count++;
    this.total += delta;
    if (this.count < SAMPLE && this.total < SAMPLE_MS) return;
    const { total } = this;
    const average = total / this.count;
    this.count = 0;
    this.total = 0;
    if (this.settling) {
      this.settling = false;
      return;
    }
    if (average <= SLOW) {
      this.strikes = 0;
      // Half-rate frames say nothing about whether full rate would hold.
      if (!resting) this.smooth += total;
      if (this.smooth > this.patience) void this.rise();
      return;
    }
    this.smooth = 0;
    if (average > HOPELESS && this.level === 0) stop3D();
    else if (this.paced) return;
    else if (this.level === 0) {
      if (!this.before || average < this.before * 0.9) return;
      // Far less work and no faster: the display or a power saver sets the pace, so give the detail back.
      this.paced = true;
      if (average < HOPELESS) this.setLevel(2);
    } else if (average > BAD || ++this.strikes > 1) this.fall(average);
  }

  private fall(average: number) {
    this.before ||= average;
    if (performance.now() - this.raised < TRIAL) {
      this.failures++;
      this.patience *= 3;
    }
    this.setLevel(average > HOPELESS ? 0 : this.level - 1);
  }

  private async rise() {
    if (this.level >= TOP || this.probing || this.failures >= TRIES || !this.probe) return;
    // Changing resolution mid-scroll could show, so it waits for a still moment.
    if (performance.now() - this.touched < 300) return;
    this.probing = true;
    const { level } = this;
    const cost = await this.probe();
    this.probing = false;
    if (cost === undefined || level !== this.level || document.hidden) return;
    if ((cost * work(level + 1)) / work(level) > BUDGET) {
      this.smooth = 0;
      this.patience = Math.min(this.patience * 2, 60000);
      return;
    }
    this.raised = performance.now();
    this.setLevel(level + 1);
  }
}

export const loop = new Loop();
