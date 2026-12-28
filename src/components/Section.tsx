import type { ReactNode } from 'react';
import * as m from 'framer-motion/m';
import { Reveal } from '@/components/Reveal';
import { SignalThread } from '@/components/SignalThread';
import { SplitText } from '@/components/SplitText';
import { easeOutExpo, viewportOnce } from '@/lib/motion';

/** Index, drawn rule and heading, shared by every titled section. */
export function SectionHeader({
  index,
  children,
  lead,
  aside,
}: {
  index: string;
  children: ReactNode;
  lead?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="relative mb-12 sm:mb-16">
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
      <h2 className="display mt-6 text-h2 text-primary">{children}</h2>
      {(lead || aside) && (
        <Reveal className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          {lead && <p className="max-w-measure text-lead text-secondary">{lead}</p>}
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
  title,
  lead,
  aside,
  children,
}: {
  id: string;
  index: string;
  title: string;
  lead?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="relative scroll-mt-8 py-24 sm:py-32">
      <div className="container-page">
        <SectionHeader index={index} lead={lead} aside={aside}>
          <SplitText text={title} />
        </SectionHeader>
        {children}
      </div>
    </section>
  );
}
