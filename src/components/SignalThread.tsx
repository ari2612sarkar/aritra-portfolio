import { useRef } from 'react';
import { useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSectionProgress } from '@/hooks/useSectionProgress';
import { cx } from '@/lib/utils';

/**
 * The vertical line that carries the eye from the end of one section to the
 * heading of the next. It fills as the gap scrolls past, then lights the node
 * the heading rule starts from. `joined` drops the fade at the top, for the one
 * thread that continues the hero's scroll cue.
 */
export function SignalThread({ className, joined }: { className?: string; joined?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const scrollYProgress = useSectionProgress(ref, ['start 0.96', 'end 0.68']);
  const node = useTransform(scrollYProgress, [0.88, 1], [0, 1]);

  const top = joined ? 'from-hairline-strong' : 'from-transparent';
  const litTop = joined ? 'from-accent' : 'from-transparent';

  return (
    <div ref={ref} className={cx('absolute left-[3px] w-px', className)} aria-hidden>
      <span className={cx('absolute inset-0 bg-linear-to-b to-hairline-strong', top)} />
      <m.span
        style={{ scaleY: reduced ? 1 : scrollYProgress }}
        className={cx('absolute inset-0 origin-top bg-linear-to-b to-accent', litTop)}
      />
      <span className="absolute -bottom-[7px] -left-[3px] h-[7px] w-[7px] rounded-full border border-hairline-strong bg-surface" />
      <m.span
        style={{ opacity: reduced ? 1 : node, scale: reduced ? 1 : node }}
        className="absolute -bottom-[7px] -left-[3px] h-[7px] w-[7px] rounded-full bg-accent"
      />
    </div>
  );
}
