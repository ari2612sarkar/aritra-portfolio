import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { reveal, viewportOnce } from '@/lib/motion';
import { cx } from '@/lib/utils';

type SectionProps = {
  id: string;
  index: string;
  title: string;
  lead?: string;
  children: ReactNode;
  className?: string;
};

/** A titled page section with a monospace index and a hairline rule. */
export function Section({ id, index, title, lead, children, className }: SectionProps) {
  return (
    <section id={id} className={cx('relative scroll-mt-24 py-24 sm:py-32', className)}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <motion.header
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-14 sm:mb-20"
        >
          <div className="flex items-baseline gap-4">
            <span className="eyebrow tabular-nums">{index}</span>
            <div className="rule flex-1" aria-hidden="true" />
          </div>
          <h2 className="display mt-5 text-4xl sm:text-5xl lg:text-6xl text-primary">{title}</h2>
          {lead ? (
            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-secondary">
              {lead}
            </p>
          ) : null}
        </motion.header>
        {children}
      </div>
    </section>
  );
}
