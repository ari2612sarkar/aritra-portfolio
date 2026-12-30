import type { ReactNode } from 'react';
import * as m from 'framer-motion/m';
import { Reveal } from '@/components/Reveal';
import { SignalThread } from '@/components/SignalThread';
import { SplitText } from '@/components/SplitText';
import type { Form } from '@/field/forms';
import { easeOutExpo, viewportOnce } from '@/lib/motion';
import { cx } from '@/lib/utils';

/**
 * Index, drawn rule and heading, shared by every titled section. `form` names the shape the
 * background field takes in the open space beside the heading, or above it on an upright screen.
 */
export function SectionHeader({
  index,
  form,
  children,
  lead,
  aside,
}: {
  index: string;
  form?: Form;
  children: ReactNode;
  lead?: string;
  aside?: ReactNode;
}) {
  return (
    <header data-form={form} className={cx('relative mb-14 sm:mb-20', form && 'lg:pb-14')}>
      <SignalThread joined={index === '01'} className="bottom-full h-24 sm:h-32" />
      <div className="flex items-center gap-4 pl-6">
        <span className="eyebrow tabular-nums">{index}</span>
        <m.span
          className="h-px flex-1 origin-left bg-linear-to-r from-hairline-strong to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={viewportOnce}
          transition={{ duration: 1, ease: easeOutExpo }}
          aria-hidden
        />
      </div>
      <h2 className={cx('display mt-8 max-w-[14ch] text-h2 text-primary sm:mt-10', form && 'portrait:mt-56')}>{children}</h2>
      {(lead || aside) && (
        <Reveal className="mt-7 flex flex-col items-start gap-6" delay={0.12}>
          {lead && <p className="max-w-[31rem] text-lead text-secondary">{lead}</p>}
          {aside}
        </Reveal>
      )}
    </header>
  );
}

/** A titled page section. */
export function Section({
  id,
  index,
  form,
  ground,
  title,
  lead,
  aside,
  children,
}: {
  id: string;
  index: string;
  form?: Form;
  /** A sheet of its own that slides over the field, for content that needs a quiet ground. */
  ground?: 'plate';
  title: string;
  lead?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="relative scroll-mt-8 py-24 sm:py-36">
      {ground && <div data-plate className="sheet absolute inset-0 rounded-[1.75rem] lg:rounded-[3rem]" aria-hidden />}
      <div className="container-page relative">
        <SectionHeader index={index} form={form} lead={lead} aside={aside}>
          <SplitText text={title} />
        </SectionHeader>
        {children}
      </div>
    </section>
  );
}
