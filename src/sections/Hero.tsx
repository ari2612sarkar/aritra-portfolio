import { useRef } from 'react';
import { useInView, useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { ArrowDown, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons';
import { buttonClass, ButtonLink } from '@/components/Button';
import { SplitText } from '@/components/SplitText';
import { profile } from '@/data/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSectionProgress } from '@/hooks/useSectionProgress';
import { heroBeat, heroItem } from '@/lib/motion';
import { asset } from '@/lib/utils';

const profileLink =
  'flex h-11 w-11 items-center justify-center rounded-full border border-hairline-strong text-secondary transition-[color,border-color,translate,scale] duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent active:translate-y-0 active:scale-90';

/** The opening screen. The environment behind it belongs to Stage. */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const onScreen = useInView(sectionRef);

  // Leaving the hero, the text lifts away and hands the screen to the environment.
  const scrollYProgress = useSectionProgress(sectionRef, ['start start', 'end start']);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -60]);
  const contentOpacity = useTransform(scrollYProgress, [0.12, 0.75], [1, reduced ? 1 : 0]);
  // The cue's line fills as the page starts to move and its label steps aside.
  const cueLine = useTransform(scrollYProgress, [0, 0.42], [reduced ? 1 : 0.18, 1]);
  const cueLabel = useTransform(scrollYProgress, [0, 0.16], [1, 0]);

  const block = (delay: number) => ({
    variants: heroItem,
    custom: delay,
    initial: reduced ? false : 'hidden',
    animate: 'visible',
  });

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-paused={!onScreen || undefined}
      className="relative flex min-h-svh items-end pt-[39svh] pb-10 sm:pb-32 landscape:items-center landscape:pt-28"
    >
      {/* Keeps the text on a quiet ground wherever the environment drifts. */}
      <m.div style={{ opacity: contentOpacity }} className="hero-scrim pointer-events-none absolute inset-x-0 top-0 -bottom-32" aria-hidden />

      <div className="container-page relative">
        <m.div style={{ y: contentY, opacity: contentOpacity }}>
          <m.p {...block(heroBeat.name)} className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-body sm:mb-7">
            <span className="font-medium text-primary">{profile.name}</span>
            <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
            <span className="text-secondary">{profile.institution}</span>
          </m.p>

          {/* Broken by hand on wide screens, so the headline and the environment share the width. */}
          <h1 className="display hero-title text-primary">
            <span className="block">
              <SplitText text="Building" delay={heroBeat.headline} onMount />{' '}
              <br className="hidden landscape:block" />
              <SplitText text="Intelligent Systems." delay={heroBeat.headline + 0.05} onMount />
            </span>
            <span className="mt-[0.04em] block">
              <SplitText text="Engineering" delay={heroBeat.headline + 0.12} onMount />{' '}
              <br className="hidden landscape:block" />
              <SplitText
                text="what comes next."
                delay={heroBeat.headline + 0.16}
                wordClassName="serif-accent accent-ink"
                onMount
              />
            </span>
          </h1>

          <m.p {...block(heroBeat.summary)} className="mt-6 max-w-[33rem] text-lead text-secondary sm:mt-8">
            {profile.summary}
          </m.p>

          <m.div {...block(heroBeat.actions)} className="mt-7 flex flex-wrap items-center gap-3 sm:mt-10">
            <Link to="/#projects" data-magnetic className={buttonClass('primary', 'group')}>
              View projects
              <ArrowDown size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
            </Link>
            <Link to="/#experience" data-magnetic className={buttonClass('secondary', 'max-sm:hidden')}>
              Explore experience
            </Link>
            <ButtonLink variant="secondary" href={asset(profile.resumePath)} download>
              <Download size={16} aria-hidden />
              Resume
            </ButtonLink>
            <span className="flex gap-2 sm:ml-2">
              <a href={profile.github} target="_blank" rel="noreferrer noopener" aria-label="GitHub profile" className={profileLink}>
                <GithubIcon size={18} />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn profile" className={profileLink}>
                <LinkedinIcon size={18} />
              </a>
            </span>
          </m.div>
        </m.div>
      </div>

      {/* Scroll cue. Its line meets the thread that opens the next section. */}
      <m.div {...block(heroBeat.cue)} className="absolute inset-x-0 bottom-0 max-sm:hidden">
        <div className="container-page">
          <Link to="/#capabilities" aria-label="Scroll to capabilities" className="group relative flex h-24 w-fit items-start pl-6">
            <span className="absolute inset-y-0 left-[3px] w-px overflow-hidden bg-hairline-strong" aria-hidden>
              <m.span style={{ scaleY: cueLine }} className="absolute inset-0 origin-top bg-accent" />
              <span className="absolute inset-x-0 top-0 h-1/4 animate-signal-drop bg-linear-to-b from-transparent to-accent" />
            </span>
            <m.span style={{ opacity: cueLabel }} className="text-meta text-tertiary transition-colors group-hover:text-accent">
              Scroll
            </m.span>
          </Link>
        </div>
      </m.div>
    </section>
  );
}
