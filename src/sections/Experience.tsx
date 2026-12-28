import { useRef, useState } from 'react';
import { AnimatePresence, useInView, useSpring } from 'framer-motion';
import * as m from 'framer-motion/m';
import { Info, MapPin } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { SideInterestCard } from '@/components/SideInterestCard';
import { Tag } from '@/components/Tag';
import { experience, type Experience as Job } from '@/data/experience';
import { sideInterests } from '@/data/sideInterests';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSectionProgress } from '@/hooks/useSectionProgress';
import { easeOutExpo } from '@/lib/motion';
import { cx } from '@/lib/utils';

/** The line fills to this height of the viewport, and a node lights as it passes. */
const TRACE_LINE = 0.62;

function Role({ job, open, onToggle }: { job: Job; open: boolean; onToggle: () => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const reached = useInView(ref, { margin: `100000px 0px -${(1 - TRACE_LINE) * 100}% 0px` });
  const onScreen = useInView(ref);
  const current = job.end === null;

  return (
    <li ref={ref} data-paused={!onScreen || undefined} className="group relative pb-6 pl-8 last:pb-0 sm:pl-12">
      <span
        className={cx(
          'absolute top-7 left-0 flex h-[15px] w-[15px] items-center justify-center rounded-full border bg-surface transition-colors duration-500 sm:left-0.5',
          reached ? 'border-accent' : 'border-hairline-strong',
        )}
        aria-hidden
      >
        <span
          className={cx(
            'h-[7px] w-[7px] rounded-full transition-[scale,background-color] duration-500 ease-out-expo',
            reached ? 'scale-100 bg-accent' : 'scale-50 bg-tertiary',
          )}
        />
        {current && <span className="absolute inset-0 animate-node-pulse rounded-full border border-accent" />}
      </span>

      <Reveal
        className={cx(
          'rounded-2xl border px-5 py-6 transition-colors duration-300 sm:px-7',
          current
            ? 'border-accent/35 bg-raised'
            : 'border-transparent hover:border-hairline hover:bg-raised focus-within:border-hairline',
          !current && open && 'border-hairline bg-raised',
        )}
      >
        <div className="grid gap-x-8 gap-y-3 lg:grid-cols-[11.5rem_minmax(0,1fr)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:flex-col lg:items-start">
            <p className={cx('font-mono text-meta tabular-nums', current ? 'text-accent' : 'text-secondary')}>
              {job.period}
            </p>
            {current && <Tag tone="accent">Current role</Tag>}
            {job.location && (
              <p className="flex items-start gap-1.5 text-meta text-tertiary">
                <MapPin size={14} className="mt-[3px] shrink-0" aria-hidden />
                {job.location}
              </p>
            )}
          </div>

          <div className="max-w-measure-wide">
            <h3 className="text-h3 font-medium tracking-tight text-primary">{job.role}</h3>
            <p className="mt-1.5 text-body text-primary">{job.company}</p>
            {job.guidance && <p className="mt-1 text-small text-tertiary">Under the guidance of {job.guidance}</p>}
            <p className="mt-4 text-body text-secondary">{job.summary}</p>

            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              aria-controls={`role-${job.id}`}
              className="mt-3 -ml-1 inline-flex min-h-11 items-center gap-3 rounded-full px-1 text-small font-medium text-primary transition-colors hover:text-accent active:opacity-70"
            >
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-current" aria-hidden>
                <span className="absolute h-[1.5px] w-2.5 rounded-full bg-current" />
                <span
                  className={cx(
                    'absolute h-[1.5px] w-2.5 rounded-full bg-current transition-transform duration-400 ease-out-expo',
                    open ? 'rotate-0' : 'rotate-90',
                  )}
                />
              </span>
              {open ? 'Show less' : 'What I worked on'}
              <span className="sr-only"> at {job.company}</span>
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <m.div
                  id={`role-${job.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: easeOutExpo }}
                  className="overflow-hidden"
                >
                  <ul className="space-y-3 pt-4">
                    {job.highlights.map((h) => (
                      <li key={h} className="flex gap-3.5 text-body text-secondary">
                        <span className="mt-[0.72em] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2 pt-6 pb-1">
                    {job.stack.map((s) => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </div>
                  {job.titleNote && (
                    <p className="mt-4 flex items-start gap-2.5 text-small text-tertiary">
                      <Info size={15} className="mt-1 shrink-0" aria-hidden />
                      {job.titleNote}
                    </p>
                  )}
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
    </li>
  );
}

export function Experience() {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set([experience[0].id]));
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();

  const scrollYProgress = useSectionProgress(listRef, [`start ${TRACE_LINE}`, `end ${TRACE_LINE}`]);
  const trace = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  const allOpen = open.size === experience.length;
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <Section
      id="experience"
      index="03"
      title="Experience"
      lead="Five internships and a research fellowship, across backend, GenAI, document systems and energy research. Open a role to see what I worked on."
      aside={
        <button
          type="button"
          onClick={() => setOpen(new Set(allOpen ? [] : experience.map((j) => j.id)))}
          className="inline-flex min-h-11 w-fit shrink-0 items-center text-small active:opacity-70"
        >
          <span className="link">{allOpen ? 'Close all roles' : 'Open all roles'}</span>
        </button>
      }
    >
      <ol ref={listRef} className="relative">
        <span className="absolute inset-y-8 left-[7px] w-px bg-hairline-strong sm:left-[9px]" aria-hidden />
        <m.span
          style={{ scaleY: reduced ? 1 : trace }}
          className="absolute inset-y-8 left-[7px] w-px origin-top bg-accent sm:left-[9px]"
          aria-hidden
        />
        {experience.map((job) => (
          <Role key={job.id} job={job} open={open.has(job.id)} onToggle={() => toggle(job.id)} />
        ))}
      </ol>

      <div className="mt-12 space-y-4 pl-8 sm:pl-12">
        {sideInterests.map((item) => (
          <Reveal key={item.id}>
            <SideInterestCard item={item} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
