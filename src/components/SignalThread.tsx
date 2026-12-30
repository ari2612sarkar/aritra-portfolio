import { cx } from '@/lib/utils';

/**
 * The vertical line that carries the eye from the end of one section to the heading of the next.
 * motion/scenes.ts fills it as the gap scrolls past, then lights the node the heading's rule starts
 * from. `joined` drops the fade at the top, for the one thread that continues the line before it.
 */
export function SignalThread({ className, joined }: { className?: string; joined?: boolean }) {
  return (
    <div data-thread className={cx('absolute left-[3px] w-px', className)} aria-hidden>
      <span className={cx('absolute inset-0 bg-linear-to-b to-hairline-strong', joined ? 'from-hairline-strong' : 'from-transparent')} />
      <span
        data-line
        className={cx('absolute inset-0 origin-top bg-linear-to-b to-accent', joined ? 'from-accent' : 'from-transparent')}
      />
      <span className="absolute -bottom-[7px] -left-[3px] h-[7px] w-[7px] rounded-full border border-hairline-strong bg-surface" />
      <span data-node className="absolute -bottom-[7px] -left-[3px] h-[7px] w-[7px] rounded-full bg-accent" />
    </div>
  );
}
