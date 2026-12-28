import { Fragment } from 'react';
import * as m from 'framer-motion/m';
import { easeOutExpo, viewportOnce } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cx } from '@/lib/utils';

/**
 * Word-level masked reveal: each word rises out of its own clipping box. Words
 * are separated by real spaces, so wrapping, selection and find-in-page behave
 * as they would for plain text. Reduced motion renders the string untouched.
 */
export function SplitText({
  text,
  delay = 0,
  stagger = 0.04,
  onMount = false,
  wordClassName,
}: {
  text: string;
  delay?: number;
  stagger?: number;
  /** Play on mount instead of on scroll, for text above the fold. */
  onMount?: boolean;
  wordClassName?: string;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <span className={wordClassName}>{text}</span>;

  // The mask is what gets observed: the word itself starts clipped, out of sight.
  const trigger = onMount ? { animate: 'shown' } : { whileInView: 'shown', viewport: viewportOnce };

  const words = text.split(' ');
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      {i > 0 && ' '}
      {/* Padding gives descenders room inside the mask; the margin gives it back. */}
      <m.span
        initial="hidden"
        {...trigger}
        className="-mx-[0.06em] -mb-[0.18em] inline-block overflow-hidden px-[0.06em] pb-[0.18em] align-bottom"
      >
        <m.span
          className={cx('inline-block', wordClassName)}
          // Lets a gradient run across the whole phrase instead of restarting on each word.
          style={{ '--word': i, '--words': words.length } as Record<string, number>}
          variants={{ hidden: { y: '120%' }, shown: { y: '0%' } }}
          transition={{ duration: 0.65, ease: easeOutExpo, delay: delay + i * stagger }}
        >
          {word}
        </m.span>
      </m.span>
    </Fragment>
  ));
}
