import { cancelFrame, frame, type FrameData } from 'framer-motion';
import '@/styles/cursor.css';

const clamp = (v: number, most: number) => Math.max(-most, Math.min(most, v));

/** A few numbers that ease towards a target together and draw themselves on the way. */
class Eased {
  readonly at: number[];
  readonly to: number[];
  private readonly rate: number;
  private readonly draw: (at: number[], done: boolean) => void;

  constructor(size: number, rate: number, draw: (at: number[], done: boolean) => void) {
    this.at = new Array<number>(size).fill(0);
    this.to = [...this.at];
    this.rate = rate;
    this.draw = draw;
  }

  jump() {
    this.to.forEach((v, i) => (this.at[i] = v));
    this.draw(this.at, true);
  }

  /** Returns whether there is still some way to go. */
  step(dt: number) {
    const share = 1 - Math.exp(-this.rate * dt);
    let left = 0;
    this.to.forEach((v, i) => {
      this.at[i] += (v - this.at[i]) * share;
      left = Math.max(left, Math.abs(v - this.at[i]));
    });
    const done = left < 0.01;
    if (done) this.jump();
    else this.draw(this.at, false);
    return !done;
  }
}

/** An element under the pointer, with its place on screen, read once and again after a scroll. */
type Held = { el: HTMLElement; eased: Eased; box?: DOMRect };

/** How far from an edge, in pixels, the pointer still lights it. */
const REACH = 420;
const CARD = '.lift, .glass';
const MAGNET = '[data-magnetic]';
const SWARM = '[data-swarm]';
/** How far around the pointer, in pixels, the logos of a swarm respond. */
const NEAR = 150;
const ACTIVE = '[data-cursor], a, button, summary, [role="button"]';

/**
 * Everything that follows the mouse: the cursor's ring, the glow behind the page, the tilt and
 * light of the card or the pull of the button beneath it, and the rise of the logos around it.
 *
 * One listener notes where the pointer is. One callback in Motion's frame loop eases
 * whatever has not arrived yet and stops once all of it has. Only transforms are
 * written, so nothing is laid out or painted again and React is never involved. The
 * dot in the middle is the system's own cursor, which cannot fall behind the hand.
 */
export function followPointer(ring: HTMLElement, glow: HTMLElement) {
  const root = document.documentElement;
  const moving = new Set<Eased>();
  const known = new WeakMap<HTMLElement, Eased>();
  let running = false;
  let shown = false;
  let card: Held | undefined;
  let magnet: Held | undefined;
  let swarm: (Held & { middles?: { x: number; y: number }[]; bits: HTMLElement[] }) | undefined;

  const step = ({ delta }: FrameData) => {
    const dt = Math.min(delta, 50) / 1000;
    for (const eased of moving) if (!eased.step(dt)) moving.delete(eased);
    if (moving.size) return;
    cancelFrame(step);
    running = false;
  };
  const wake = (eased: Eased) => {
    moving.add(eased);
    if (running) return;
    running = true;
    frame.render(step, true);
  };

  const place = (el: HTMLElement) => (at: number[]) => {
    el.style.transform = `translate3d(${at[0].toFixed(2)}px, ${at[1].toFixed(2)}px, 0)`;
  };
  const ringAt = new Eased(2, 24, place(ring));
  const glowAt = new Eased(2, 8, place(glow));

  /** Tilt around both axes, lift, where the light is, and the size of the card. */
  const tilting = (el: HTMLElement) => {
    const [top, right, bottom, left] = el.querySelectorAll<HTMLElement>(':scope > .edge i');
    const inside = el.querySelector<HTMLElement>(':scope > .edge > em');
    const lift = el.classList.contains('lift') ? -4 : 0;
    const light = (strip: HTMLElement | undefined, along: 'X' | 'Y', at: number, away: number) => {
      if (!strip) return;
      strip.style.transform = `translate${along}(${at.toFixed(1)}px)`;
      strip.style.opacity = Math.max(0, 1 - away / REACH).toFixed(3);
    };
    return new Eased(7, 13, ([x, y, up, lx, ly, w, h], done) => {
      if (done && !up && card?.el !== el) {
        el.style.transform = '';
        delete el.dataset.lit;
        return;
      }
      el.style.transform = `perspective(1400px) translateY(${(up * lift).toFixed(2)}px) rotateX(${x.toFixed(3)}deg) rotateY(${y.toFixed(3)}deg)`;
      light(top, 'X', lx, ly);
      light(right, 'Y', ly, w - lx);
      light(bottom, 'X', lx, h - ly);
      light(left, 'Y', ly, lx);
      if (inside) inside.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
    });
  };
  const pulled = (el: HTMLElement) =>
    new Eased(2, 14, ([x, y], done) => {
      el.style.transform = done && !x && !y ? '' : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });

  /** Each bit's rise, from 0 to 1. The nearest come forward the most, so the wall bends towards the hand. */
  const bitsOf = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[data-bit]')];
  const risen = (el: HTMLElement) => {
    const bits = bitsOf(el);
    return new Eased(bits.length, 11, (at, done) => {
      bits.forEach((bit, i) => {
        const up = at[i];
        bit.style.transform = done && !up ? '' : `translate3d(0, ${(up * -9).toFixed(2)}px, 0) scale(${(1 + up * 0.2).toFixed(3)})`;
      });
    });
  };

  const hold = (el: HTMLElement, make: (el: HTMLElement) => Eased): Held => {
    let eased = known.get(el);
    if (!eased) known.set(el, (eased = make(el)));
    return { el, eased };
  };

  const aim = (x: number, y: number) => {
    if (card) {
      const box = (card.box ??= card.el.getBoundingClientRect());
      const [lx, ly] = [x - box.left, y - box.top];
      // The same few pixels of movement at the edge, whatever the size of the card.
      const most = Math.max(0.9, Math.min(2.6, 1500 / box.width));
      const { eased } = card;
      eased.to[0] = clamp((ly / box.height) * 2 - 1, 1) * -most * 0.75;
      eased.to[1] = clamp((lx / box.width) * 2 - 1, 1) * most;
      if (!eased.to[2]) {
        // The light starts under the pointer instead of crossing the card to reach it.
        eased.at[3] = lx;
        eased.at[4] = ly;
      }
      eased.to[2] = 1;
      eased.to[3] = lx;
      eased.to[4] = ly;
      eased.at[5] = eased.to[5] = box.width;
      eased.at[6] = eased.to[6] = box.height;
      wake(eased);
    }
    if (magnet) {
      const { eased } = magnet;
      const box = (magnet.box ??= magnet.el.getBoundingClientRect());
      eased.to[0] = clamp((x - box.left - box.width / 2) * 0.18, 7);
      eased.to[1] = clamp((y - box.top - box.height / 2) * 0.28, 5);
      wake(eased);
    }
    if (swarm) {
      const { eased, bits } = swarm;
      swarm.middles ??= bits.map((bit) => {
        const box = (bit.parentElement ?? bit).getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
      swarm.middles.forEach((mid, i) => {
        const away = Math.hypot(mid.x - x, mid.y - y) / NEAR;
        eased.to[i] = away < 1 ? (1 - away * away) ** 2 : 0;
      });
      wake(eased);
    }
  };

  const release = (held?: Held) => {
    if (!held) return;
    if (held.el.dataset.lit) held.el.dataset.lit = 'off';
    held.eased.to[0] = held.eased.to[1] = 0;
    if (held.eased.to.length > 2) held.eased.to[2] = 0;
    wake(held.eased);
  };
  const disperse = () => {
    if (!swarm) return;
    swarm.eased.to.fill(0);
    wake(swarm.eased);
    swarm = undefined;
  };

  const onOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return;
    const nextCard = e.target.closest<HTMLElement>(CARD) ?? undefined;
    if (nextCard !== card?.el) {
      release(card);
      card = nextCard && hold(nextCard, tilting);
      if (card) card.el.dataset.lit = 'on';
    }
    const nextMagnet = e.target.closest<HTMLElement>(MAGNET) ?? undefined;
    if (nextMagnet !== magnet?.el) {
      release(magnet);
      magnet = nextMagnet && hold(nextMagnet, pulled);
    }
    const nextSwarm = e.target.closest<HTMLElement>(SWARM) ?? undefined;
    if (nextSwarm !== swarm?.el) {
      disperse();
      swarm = nextSwarm && { ...hold(nextSwarm, risen), bits: bitsOf(nextSwarm) };
    }
    const active = e.target.closest<HTMLElement>(ACTIVE);
    ring.dataset.mode = active ? (active.dataset.cursor ?? 'link') : '';
    aim(e.clientX, e.clientY);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return hide();
    for (const eased of [ringAt, glowAt]) {
      eased.to[0] = e.clientX;
      eased.to[1] = e.clientY;
      if (shown) wake(eased);
      else eased.jump();
    }
    if (!shown) {
      shown = true;
      root.dataset.pointer = 'on';
    }
    aim(e.clientX, e.clientY);
  };

  const hide = () => {
    if (!shown) return;
    shown = false;
    root.dataset.pointer = '';
    release(card);
    release(magnet);
    disperse();
    card = magnet = undefined;
  };

  const onPress = (e: PointerEvent) => (ring.dataset.down = String(e.type === 'pointerdown'));
  const onScroll = () => {
    if (card) card.box = undefined;
    if (magnet) magnet.box = undefined;
    if (swarm) swarm.middles = undefined;
  };
  // Someone who starts moving by keyboard has no use for the ring.
  const onKey = (e: KeyboardEvent) => e.key === 'Tab' && hide();

  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  window.addEventListener('pointermove', onMove, options);
  window.addEventListener('pointerover', onOver, options);
  window.addEventListener('pointerdown', onPress, options);
  window.addEventListener('pointerup', onPress, options);
  window.addEventListener('pointercancel', onPress, options);
  window.addEventListener('scroll', onScroll, options);
  window.addEventListener('keydown', onKey, options);
  root.addEventListener('pointerleave', hide, options);
  root.dataset.pointer = '';

  return () => {
    hide();
    moving.forEach((eased) => eased.jump());
    cancelFrame(step);
    listeners.abort();
    delete root.dataset.pointer;
  };
}
