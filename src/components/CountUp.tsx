import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Counts a numeric metric up when it scrolls into view.
 *
 * Only the leading number animates; any prefix or suffix in the string
 * ("−53.8%", "17.31M", "10,000 / 30 s") is preserved exactly, and a value with
 * no leading number renders untouched. Decimal places and thousands grouping
 * are matched to the source, so 0.567 never lands as 0.6.
 *
 * The parse is memoised on `value`. It must not be recreated per render: a new
 * object in the effect's dependencies restarts the animation on every frame it
 * sets state, and the number never arrives at its target.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = useReducedMotion();

  const parsed = useMemo(() => {
    const m = value.match(/^([^\d−-]*)(−?-?[\d,]+(?:\.\d+)?)(.*)$/s);
    if (!m) return null;
    const [, prefix, numRaw, suffix] = m;
    const digits = numRaw.replace(/[−,-]/g, '');
    const target = parseFloat(digits);
    if (!Number.isFinite(target)) return null;
    return {
      prefix,
      suffix,
      target,
      negative: /^[−-]/.test(numRaw),
      decimals: digits.includes('.') ? digits.split('.')[1].length : 0,
      grouped: numRaw.includes(','),
    };
  }, [value]);

  const animates = Boolean(parsed) && !reduced;
  const [shown, setShown] = useState(() => (animates ? '' : value));

  useEffect(() => {
    if (!parsed || !animates || !inView) return;
    const { prefix, suffix, target, negative, decimals, grouped } = parsed;
    const DURATION = 950;
    const start = performance.now();
    let frame = 0;

    const format = (v: number) => {
      const body = grouped
        ? v.toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        : v.toFixed(decimals);
      return `${prefix}${negative ? '−' : ''}${body}${suffix}`;
    };

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION);
      const eased = 1 - (1 - p) ** 3;
      setShown(format(target * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
      else setShown(value); // land on the exact source string
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, parsed, animates, value]);

  // Before it enters view an animating counter reserves its width with the
  // final string held invisible, so the grid does not reflow as digits grow.
  if (animates && shown === '') {
    return (
      <span ref={ref} className={className}>
        <span className="invisible">{value}</span>
      </span>
    );
  }

  return (
    <span ref={ref} className={className}>
      {animates ? shown : value}
    </span>
  );
}
