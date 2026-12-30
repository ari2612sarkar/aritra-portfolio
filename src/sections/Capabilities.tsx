import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { Edge } from '@/components/Edge';
import { SplitText } from '@/components/SplitText';
import { TransitionLink } from '@/components/TransitionLink';
import { capabilities } from '@/data/capabilities';
import { getProject } from '@/data/projects';
import { useStoryLayout } from '@/lib/live3d';
import { useTheme } from '@/lib/theme';
import { asset, cx, pad2 } from '@/lib/utils';

const SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7'];

/**
 * Four disciplines as four parts of the hero's field. The heading holds an open screen in which the
 * field separates; each part then settles into its card, whose upper half is a window onto it.
 */
export function Capabilities({ live }: { live: boolean }) {
  const story = useStoryLayout();
  const theme = useTheme();
  return (
    <section id="capabilities" aria-labelledby="capabilities-title" className="relative scroll-mt-16">
      <div
        data-beat
        className={cx('beat-scrim container-page flex flex-col items-center justify-center text-center', story ? 'min-h-[104svh]' : 'pt-10 pb-16 sm:pb-20')}
      >
        <h2 id="capabilities-title" className="display text-[clamp(2.125rem,1.4rem+3.2vw,4.25rem)] leading-[1.04] text-primary">
          <span className="block">
            <SplitText text="One system," />
          </span>
          <span className="block">
            <SplitText text="four disciplines." wordClassName="serif-accent accent-ink" />
          </span>
        </h2>
        <p className="mt-6 max-w-[27rem] text-lead text-secondary max-sm:max-w-[18rem]">
          Agents, services, data and models have to work as one. These are the four parts I build.
        </p>
      </div>

      <ul className="container-page grid gap-5 lg:grid-cols-12 lg:gap-6">
        {capabilities.map((c, i) => (
          <li key={c.id} data-card className={cx('flex', SPANS[i])}>
            {/* The scroll entrance moves this wrapper, so it never competes with the hover tilt. */}
            <div className="flex w-full">
              <article className="glass flex w-full flex-col">
                <Edge inside />
                <div data-dock className="relative min-h-[clamp(15rem,26vw,21.5rem)] flex-1">
                  <img
                    src={asset(`scenes/${theme}/${c.scene}.webp`)}
                    alt=""
                    width={720}
                    height={520}
                    loading="lazy"
                    decoding="async"
                    className={cx('absolute inset-0 h-full w-full object-contain transition-opacity duration-500', live && 'opacity-0')}
                  />
                </div>
                <div className="glass-text p-6 pt-5 sm:p-8 sm:pt-6">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-meta tabular-nums text-accent" aria-hidden>
                      {pad2(i + 1)}
                    </span>
                    <h3 className="text-[clamp(1.5rem,1.3rem+0.8vw,2rem)] leading-tight font-medium tracking-tight text-primary">
                      {c.title}
                    </h3>
                  </div>
                  <p className="mt-3 max-w-measure text-body text-secondary">{c.body}</p>
                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-meta text-tertiary" aria-label={`${c.title} tools and methods`}>
                    {c.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                  <p className="mt-3 flex flex-wrap items-center gap-x-5 text-small">
                    <span className="text-tertiary">Shown in</span>
                    {c.projects.map((slug) => (
                      <TransitionLink key={slug} to={`/projects/${slug}`} className="inline-flex min-h-11 items-center">
                        <span className="link">{getProject(slug)?.name}</span>
                      </TransitionLink>
                    ))}
                  </p>
                </div>
              </article>
            </div>
          </li>
        ))}
      </ul>

      <Handoff />
    </section>
  );
}

/** Where the four card columns leave the stage, and the thread each path joins. */
const PATHS = [
  'M 22 0 C 22 60, 0 40, 0 100',
  'M 42 0 C 42 72, 0 38, 0 100',
  'M 64 0 C 64 82, 0 34, 0 100',
  'M 86 0 C 86 92, 0 30, 0 100',
];

/** Four paths leave the cards and merge into the thread that opens the projects. */
function Handoff() {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useInView(ref);
  return (
    <div ref={ref} className="container-page" data-paused={!onScreen || undefined} aria-hidden>
      <svg data-handoff viewBox="0 0 100 100" preserveAspectRatio="none" className="ml-[3.5px] block h-40 w-full overflow-visible sm:h-56">
        <defs>
          <linearGradient id="conduit" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--accent-warm)" stopOpacity="0.15" />
            <stop offset="0.55" stopColor="var(--accent-warm)" stopOpacity="0.7" />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        {PATHS.map((d) => (
          <path key={d} d={d} className="conduit" />
        ))}
        {PATHS.map((d, i) => (
          <path key={d} d={d} className="conduit conduit-pulse" style={{ animationDelay: `${i * -1.7}s` }} />
        ))}
      </svg>
    </div>
  );
}
