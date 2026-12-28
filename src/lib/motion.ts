import type { Transition, Variants } from 'framer-motion';

export const easeOutExpo: Transition['ease'] = [0.16, 1, 0.3, 1];

/** Fires as an element clears the bottom edge, so text is never held back while it is being read. */
export const viewportOnce = { once: true, margin: '0px 0px -8% 0px' } as const;

/** The hero's opening sequence, in seconds. Everything has settled within about a second. */
export const heroBeat = { name: 0, headline: 0, summary: 0.12, focus: 0.26, actions: 0.34, cue: 0.5 } as const;

/**
 * Hero blocks: the parent passes the delay through `custom`. They start dimmed
 * rather than invisible, so the message is on screen from the very first frame.
 */
export const heroItem: Variants = {
  hidden: { opacity: 0.35, y: 14 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easeOutExpo, delay },
  }),
};
