import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, useInView } from 'framer-motion';
import * as m from 'framer-motion/m';
import { usedIn, type Skill, type SkillGroup } from '@/data/skills';
import { easeOutExpo } from '@/lib/motion';
import { useTheme } from '@/lib/theme';
import { asset, cx } from '@/lib/utils';

/** At most this many places are named; the rest are counted. */
const PLACES = 3;

function placesFor(skill: Skill) {
  const all = usedIn(skill);
  if (!all.length) return '';
  const more = all.length - PLACES;
  return `Used in ${all.slice(0, PLACES).join(', ')}${more > 0 ? ` and ${more} more` : ''}`;
}

/**
 * One category of the logo wall: a title that doubles as a readout, and its logos. Pointing at a
 * logo, tapping it or moving to it with the arrow keys puts what it is, and where it was used, in
 * the title's place, so nothing pops up over the page.
 *
 * Each band is one stop for the Tab key. lib/pointer.ts lifts the logos nearest the mouse.
 */
export function SkillBand({ group, index }: { group: SkillGroup; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const shown = useInView(ref, { once: true, margin: '0px 0px -14% 0px' });
  const theme = useTheme();
  const [active, setActive] = useState<number | null>(null);
  const [stop, setStop] = useState(0);
  const places = useMemo(() => group.skills.map(placesFor), [group]);
  const skill = active === null ? undefined : group.skills[active];

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = group.skills.length - 1;
    const next = { ArrowRight: stop + 1, ArrowDown: stop + 1, ArrowLeft: stop - 1, ArrowUp: stop - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    e.currentTarget.querySelectorAll('button')[Math.min(last, Math.max(0, next))].focus();
  };

  return (
    <section
      ref={ref}
      data-shown={shown || undefined}
      aria-labelledby={`skills-${group.id}`}
      className="skill-band relative grid gap-x-10 gap-y-7 py-10 sm:py-12 lg:grid-cols-[19rem_minmax(0,1fr)]"
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
    >
      <div className="relative min-h-[10.5rem]">
        <h3 id={`skills-${group.id}`} className="text-h3 font-medium tracking-tight text-balance text-primary">
          {group.title}
        </h3>
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={skill?.name ?? 'group'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: easeOutExpo } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.09 } }}
            className="mt-3"
          >
            {skill ? (
              <>
                <p className="text-body font-medium text-accent">{skill.name}</p>
                <p className="mt-0.5 text-small text-secondary">{skill.about}</p>
                {places[active!] && <p className="mt-1.5 text-meta text-tertiary">{places[active!]}</p>}
              </>
            ) : (
              <p className="max-w-[22rem] text-body text-secondary">{group.about}</p>
            )}
          </m.div>
        </AnimatePresence>
      </div>

      <ul data-swarm data-active={skill ? '' : undefined} className="skill-wall" onKeyDown={onKeyDown}>
        {group.skills.map((s, i) => (
          <li key={s.name} style={{ animationDelay: `${i * 38 + (index % 2) * 60}ms` }}>
            <button
              type="button"
              tabIndex={i === stop ? 0 : -1}
              aria-describedby={`skill-${group.id}-${i}`}
              data-on={i === active || undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
              onFocus={() => {
                setStop(i);
                setActive(i);
              }}
              onClick={() => setActive(i)}
              className="skill"
            >
              <span data-bit className="skill-logo">
                {s.icon ? (
                  <img
                    src={asset(`icons/${s.icon}${s.dark && theme === 'dark' ? '-dark' : ''}.svg`)}
                    alt=""
                    width={44}
                    height={44}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="font-mono text-body font-medium text-primary" aria-hidden>
                    {s.name.replace(/[^A-Z]/g, '')}
                  </span>
                )}
              </span>
              <span className={cx('skill-name', s.name.length > 16 && 'text-balance')}>{s.name}</span>
            </button>
            <span id={`skill-${group.id}-${i}`} className="sr-only">
              {s.about} {places[i]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
