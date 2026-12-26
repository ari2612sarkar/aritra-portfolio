import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Info, MapPin } from 'lucide-react';
import { Section } from '@/components/Section';
import { SideInterestCard } from '@/components/SideInterestCard';
import { Tag } from '@/components/Tag';
import { experience } from '@/data/experience';
import { sideInterests } from '@/data/sideInterests';
import { easeOutExpo, staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';
import { cx } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Experience() {
  const [open, setOpen] = useState<string | null>(experience[0]?.id ?? null);
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();

  // The spine fills from the top as the list passes through the viewport, so
  // the timeline reads as being traced rather than simply present.
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 0.85', 'end 0.4'],
  });
  const raw = useSpring(scrollYProgress, { stiffness: 90, damping: 26, restDelta: 0.001 });
  const spineScale = useTransform(raw, (v) => (reduced ? 1 : v));

  return (
    <Section
      id="experience"
      index="02"
      title="Experience"
      lead="Five internships and a research fellowship, across backend, GenAI, document systems and energy research. Open a role to see what I worked on."
    >
      <motion.ol
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        ref={listRef}
        className="relative"
      >
        {/* Spine: a static track with a filling accent line over it */}
        <div
          className="absolute left-[7px] top-2 bottom-2 w-px bg-[color:var(--hairline)] sm:left-[9px]"
          aria-hidden
        />
        <motion.div
          style={{ scaleY: spineScale }}
          className="absolute left-[7px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-[color:var(--accent)] via-[color:var(--accent)]/45 to-transparent sm:left-[9px]"
          aria-hidden
        />

        {experience.map((job, i) => {
          const isOpen = open === job.id;
          const isCurrent = job.end === null;
          return (
            <motion.li key={job.id} variants={staggerItem} className="relative pl-8 pb-10 sm:pl-12">
              {/* Node */}
              <span
                className={cx(
                  'absolute left-0 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border sm:h-[19px] sm:w-[19px]',
                  isCurrent
                    ? 'border-[color:var(--accent)] bg-[color:var(--surface)]'
                    : 'border-hairline-strong bg-[color:var(--surface)]',
                )}
                aria-hidden
              >
                <span
                  className={cx(
                    'h-1.5 w-1.5 rounded-full',
                    isCurrent ? 'bg-[color:var(--accent)]' : 'bg-[color:var(--text-tertiary)]',
                  )}
                />
                {isCurrent && (
                  <span className="absolute h-4 w-4 animate-ping rounded-full border border-[color:var(--accent)] opacity-40 sm:h-[19px] sm:w-[19px]" />
                )}
              </span>

              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : job.id)}
                aria-expanded={isOpen}
                aria-controls={`exp-panel-${job.id}`}
                className="group block w-full text-left"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-[11px] tabular-nums text-accent">{job.period}</span>
                  {isCurrent && (
                    <Tag tone="accent" className="!py-0.5">
                      Current
                    </Tag>
                  )}
                </div>
                <h3 className="mt-2 text-xl font-medium text-primary transition-colors group-hover:text-accent sm:text-2xl">
                  {job.role}
                </h3>
                <p className="mt-1 text-[15px] text-secondary">{job.company}</p>
                {job.location && (
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-tertiary">
                    <MapPin size={11} aria-hidden />
                    {job.location}
                  </p>
                )}
                {job.guidance && (
                  <p className="mt-1.5 text-[13px] text-tertiary">Under the guidance of {job.guidance}</p>
                )}
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-secondary">{job.summary}</p>
                <span className="mt-3 inline-block font-mono text-[11px] text-tertiary transition-colors group-hover:text-accent">
                  {isOpen ? '× close' : '+ what I worked on'}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`exp-panel-${job.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.42, ease: easeOutExpo }}
                    className="overflow-hidden"
                  >
                    <div className="pt-5">
                      <ul className="space-y-3">
                        {job.highlights.map((h, hi) => (
                          <li key={hi} className="flex gap-3 text-sm leading-relaxed text-secondary">
                            <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[color:var(--accent)]" aria-hidden />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {job.stack.map((s) => (
                          <Tag key={s}>{s}</Tag>
                        ))}
                      </div>

                      {job.titleNote && (
                        <p className="mt-5 flex items-start gap-2 rounded-lg border border-hairline bg-raised p-3 text-xs leading-relaxed text-tertiary">
                          <Info size={13} className="mt-0.5 shrink-0" aria-hidden />
                          <span>
                            <span className="text-secondary">Source note:</span> {job.titleNote}
                          </span>
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {i < experience.length - 1 && <div className="mt-8 h-px bg-[color:var(--hairline)]" aria-hidden />}
            </motion.li>
          );
        })}
      </motion.ol>

      <div className="ml-8 space-y-4 sm:ml-12">
        {sideInterests.map((item) => (
          <SideInterestCard key={item.id} item={item} />
        ))}
      </div>
    </Section>
  );
}
