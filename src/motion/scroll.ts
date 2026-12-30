import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { setScroller } from '@/lib/glide';

gsap.registerPlugin(ScrollTrigger);

/**
 * Gives a mouse wheel the even movement a touch screen already has. The page still travels exactly
 * as far as the wheel asked. Touch, the keyboard and the scrollbar stay native.
 *
 * Lenis has no loop of its own here: GSAP's ticker moves the page and then everything that depends
 * on where the page is, in that order and in the same frame.
 */
export function startScroll() {
  const lenis = new Lenis({ lerp: 0.115, autoRaf: false, syncTouch: false, stopInertiaOnNavigate: true });
  const raf = (time: number) => lenis.raf(time * 1000);
  const offScroll = lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  // Lenis already carries the page over a slow frame; GSAP doing the same would show as a jump.
  gsap.ticker.lagSmoothing(0);
  setScroller({
    to: (y, instant) => lenis.scrollTo(y, instant ? { immediate: true, force: true } : { duration: 1.25, easing: (t) => 1 - (1 - t) ** 4 }),
    hold: (still) => (still ? lenis.stop() : lenis.start()),
  });
  return () => {
    setScroller();
    offScroll();
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}
