import { Fragment, useRef, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cx } from '@/lib/utils';

/**
 * Text that rises out of its own line, letter by letter or word by word. Words are separated by
 * real spaces and never break inside, so wrapping, selection and find-in-page work as for plain
 * text. The movement is a CSS animation, so it stays smooth while the page is still starting up.
 *
 * Letters are read out one at a time by some screen readers, so a heading split into letters
 * carries its text in an aria-label as well.
 */
export function SplitText({
  text,
  delay = 0,
  by = 'word',
  onMount = false,
  wordClassName,
}: {
  text: string;
  /** Seconds. */
  delay?: number;
  by?: 'word' | 'letter';
  /** Play at once instead of on scroll, for text above the fold. */
  onMount?: boolean;
  wordClassName?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  if (useReducedMotion()) return <span className={wordClassName}>{text}</span>;

  const words = text.split(' ');
  const gap = by === 'letter' ? 0.022 : 0.055;
  let order = 0;
  const bit = (content: string, key: number, style?: CSSProperties) => (
    <span
      key={key}
      className={cx('split-bit', by === 'word' && wordClassName)}
      style={{ animationDelay: `${(delay + order++ * gap).toFixed(3)}s`, ...style }}
    >
      {content}
    </span>
  );

  return (
    <span ref={ref} data-shown={onMount || seen || undefined} className="split">
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="split-mask">
            {by === 'letter'
              ? [...word].map((letter, n) => bit(letter, n))
              : // Lets a gradient run across the whole phrase instead of restarting on each word.
                bit(word, 0, { '--word': i, '--words': words.length } as CSSProperties)}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
