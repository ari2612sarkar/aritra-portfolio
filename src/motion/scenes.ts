import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** What is visible of an aperture before it opens. */
const SLOTS = { center: 'inset(18% 24% 18% 24%)', left: 'inset(10% 56% 10% 0%)', right: 'inset(10% 0% 10% 56%)' };

/**
 * Every movement tied to the scroll position, for whichever page is showing. Markup asks for one by
 * name, so a section says what should happen and never how:
 *
 *   data-depth="0.12"   drifts against the page, by that share of the screen's height
 *   data-shift="7"      comes in from the right by that share of the screen's width
 *   data-aperture       opens to its full size as it arrives: from the center, left or right
 *   data-zoom           the picture inside an aperture settles from slightly too close
 *   data-ignite         words light up one after another as they are reached
 *   data-plate          a section's ground widens from a sheet to the full page
 *   data-thread         the line into a heading fills, then lights its node
 *   data-trace          the career line fills to the point being read
 *   data-exit           leaves early as its section scrolls away; "fade" stays in place
 *
 * Each one ends at the element's ordinary style, so the page is complete if this file never loads.
 */
export function mountScenes(page: HTMLElement) {
  const wide = window.matchMedia('(min-width: 1024px)').matches;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  // A wheel is already smoothed. A finger is not, and a short lag hides its steps.
  const scrub = touch ? 0.25 : true;
  const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-${name}]`, page);

  const context = gsap.context(() => {
    for (const el of all('exit')) {
      gsap.to(el, {
        yPercent: el.dataset.exit === 'fade' ? 0 : -14,
        // Opacity alone: hidden elements could no longer be reached with the keyboard.
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section'), start: '12% top', end: '72% top', scrub },
      });
    }
    for (const el of all('depth')) {
      const reach = Number(el.dataset.depth) * (wide ? 1 : 0.4);
      if (!reach) continue;
      gsap.fromTo(
        el,
        { y: () => reach * window.innerHeight },
        { y: () => -reach * window.innerHeight, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub, invalidateOnRefresh: true } },
      );
    }
    for (const el of all('shift')) {
      const reach = Number(el.dataset.shift) * (wide ? 1 : 0.6);
      gsap.fromTo(el, { x: () => (reach / 100) * window.innerWidth }, { x: 0, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub, invalidateOnRefresh: true } });
    }
    for (const el of all('aperture')) {
      const slot = wide ? SLOTS[el.dataset.aperture as keyof typeof SLOTS] : 'inset(9% 4% 9% 4%)';
      gsap.fromTo(
        el,
        { clipPath: slot },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 45%', scrub } },
      );
      const inner = el.querySelector('[data-zoom]');
      if (inner) gsap.fromTo(inner, { scale: 1.16 }, { scale: 1, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 30%', scrub } });
    }
    for (const el of all('ignite')) {
      gsap.fromTo(
        el.querySelectorAll('[data-word]'),
        { opacity: 0.16 },
        { opacity: 1, ease: 'none', stagger: 0.5, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub } },
      );
    }
    for (const el of all('plate')) {
      // Scaled and not clipped: a clip this tall would be painted again on every frame.
      gsap.fromTo(el, { scaleX: wide ? 0.86 : 0.94 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 25%', scrub } });
    }
    for (const el of all('thread')) {
      const [line, node] = [el.querySelector('[data-line]'), el.querySelector('[data-node]')];
      const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top 96%', end: 'bottom 68%', scrub } });
      timeline.fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 1 });
      timeline.fromTo(node, { scale: 0 }, { scale: 1, duration: 0.14 }, 0.86);
    }
    for (const el of all('trace')) {
      gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top 62%', end: 'bottom 62%', scrub } });
    }
    for (const card of all('card')) {
      gsap.fromTo(card.firstElementChild, { y: wide ? 110 : 40 }, { y: 0, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 58%', scrub } });
    }
    for (const el of all('handoff')) {
      gsap.fromTo(
        el,
        { clipPath: 'inset(-4px -4px 100% -4px)' },
        { clipPath: 'inset(-4px -4px 0% -4px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 88%', end: 'bottom 60%', scrub } },
      );
    }
    gsap.fromTo('[data-progress]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: page, start: 0, end: 'max', scrub } });
  }, document.documentElement);

  // Roles open, filters rearrange and fonts arrive: positions are read again once the page settles.
  let height = page.offsetHeight;
  let timer = 0;
  const sizes = new ResizeObserver(() => {
    if (page.offsetHeight === height) return;
    height = page.offsetHeight;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
  });
  sizes.observe(page);

  return () => {
    window.clearTimeout(timer);
    sizes.disconnect();
    context.revert();
  };
}
