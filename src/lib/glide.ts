/**
 * Who moves the page. The router and the menu ask here, so neither needs to know whether the
 * inertial scroller (motion/scroll.ts) is running or the browser is doing it alone.
 */
type Scroller = { to: (y: number, instant: boolean) => void; hold: (still: boolean) => void };

let scroller: Scroller | undefined;

export function setScroller(next?: Scroller) {
  scroller = next;
}

/** Moves to a position, or to an element with its own scroll margin respected. */
export function glide(target: number | HTMLElement, instant = false) {
  const y =
    typeof target === 'number'
      ? target
      : target.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
  if (scroller) scroller.to(y, instant);
  // 'auto' defers to the CSS, which is smooth unless reduced motion is on.
  else window.scrollTo({ top: y, behavior: instant ? 'instant' : 'auto' });
}

/** Keeps the page still while something lies over it. */
export function holdPage(still: boolean) {
  scroller?.hold(still);
}
