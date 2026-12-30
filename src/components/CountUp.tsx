import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const DURATION = 900;

/** Splits "−53.8%" or "10,000 / 30 s" into its leading number and what surrounds it. */
function parse(value: string) {
  const m = value.match(/^([^\d−-]*)([−-]?)([\d,]+(?:\.\d+)?)(.*)$/s);
  if (!m) return null;
  const [, prefix, sign, digits, suffix] = m;
  const decimals = digits.split('.')[1]?.length ?? 0;
  // Made once: building a formatter costs far more than using it, and this runs on every frame.
  const { format: plain } = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: digits.includes(','),
  });
  const format = (v: number) => prefix + sign + plain(v) + suffix;
  return { target: parseFloat(digits.replaceAll(',', '')), format };
}

/**
 * Counts a metric up once, when it scrolls into view.
 *
 * The real value is always in the document, so layout, search and screen readers
 * never see an intermediate number. The count is an overlay drawn on top of it.
 * Values without a leading number simply render.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const overlay = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  // Bottom margin only. An inset on every side would hide short values that
  // sit near the left edge of a phone screen.
  const inView = useInView(ref, { once: true, margin: '0px 0px -6% 0px' });
  const parsed = useMemo(() => parse(value), [value]);
  const [done, setDone] = useState(false);
  const animating = parsed !== null && !reduced && !done;

  useEffect(() => {
    if (!parsed || !animating || !inView) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, Math.max(0, (now - start) / DURATION));
      if (p === 1) return setDone(true);
      if (overlay.current) overlay.current.textContent = parsed.format(parsed.target * (1 - (1 - p) ** 3));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [parsed, animating, inView]);

  return (
    <span ref={ref} className="relative inline-block">
      <span className={animating ? 'opacity-0' : undefined}>{value}</span>
      {animating && <span ref={overlay} className="absolute inset-0" aria-hidden />}
    </span>
  );
}
