import { useRef } from 'react';
import { useScroll, useTransform } from 'framer-motion';
import * as m from 'framer-motion/m';
import { ArrowDown, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons';
import { buttonClass, ButtonLink } from '@/components/Button';
import { InferenceField } from '@/components/InferenceField';
import { SplitText } from '@/components/SplitText';
import { focusAreas, profile } from '@/data/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { heroBeat, heroItem } from '@/lib/motion';
import { asset } from '@/lib/utils';

const profileLink =
  'flex h-11 w-11 items-center justify-center rounded-full border border-hairline-strong text-secondary transition-[color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent active:translate-y-0 active:scale-90';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  // Leaving the hero, the text lifts away and the field falls behind it.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -60]);
  const contentOpacity = useTransform(scrollYProgress, [0.12, 0.75], [1, reduced ? 1 : 0]);
  const fieldY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 110]);
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.9], [0.8, reduced ? 0.8 : 0]);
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
    <section ref={sectionRef} id="hero" className="relative flex min-h-svh items-center overflow-hidden pt-28 pb-32">
      {/* The field sits where the type is not. Masks fade it out, so nothing is
          painted over the page behind it. */}
      <m.div
        style={{ y: fieldY, opacity: fieldOpacity }}
        className="absolute inset-0 [mask-image:linear-gradient(to_right,rgb(0_0_0/0.12),rgb(0_0_0/0.5))] lg:left-[34%] lg:[mask-image:linear-gradient(to_right,transparent_4%,#000_52%)]"
        aria-hidden
      >
        <InferenceField className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_72%,transparent)]" />
      </m.div>
      <div
        className="grid-texture pointer-events-none absolute inset-0 [mask-image:radial-gradient(90%_80%_at_60%_30%,#000,transparent)]"
        aria-hidden
      />

      <div className="container-page relative">
        <m.div style={{ y: contentY, opacity: contentOpacity }}>
          <m.p {...block(heroBeat.name)} className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-body">
            <span className="font-medium text-primary">{profile.name}</span>
            <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
            <span className="text-secondary">{profile.institution}</span>
          </m.p>

          <h1 className="display text-hero text-primary">
            <span className="block">
              <SplitText text={profile.headline} delay={heroBeat.headline} onMount />
            </span>
            <span className="mt-[0.04em] block">
              <SplitText text="Engineering" delay={heroBeat.headline + 0.1} onMount />{' '}
              <SplitText
                text="what comes next."
                delay={heroBeat.headline + 0.14}
                wordClassName="serif-accent text-accent"
                onMount
              />
            </span>
          </h1>

          <m.p {...block(heroBeat.summary)} className="mt-8 max-w-measure text-lead text-secondary">
            {profile.summary}
          </m.p>

          <m.ul
            {...block(heroBeat.focus)}
            className="mt-7 flex max-w-3xl flex-wrap gap-x-6 gap-y-2"
            aria-label="Core engineering focus"
          >
            {focusAreas.map((area) => (
              <li key={area} className="flex items-center gap-2.5 text-small text-secondary">
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                {area}
              </li>
            ))}
          </m.ul>

          <m.div {...block(heroBeat.actions)} className="mt-10 flex flex-wrap items-center gap-3">
            <Link to="/#projects" className={buttonClass('primary', 'group')}>
              View projects
              <ArrowDown size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
            </Link>
            <Link to="/#experience" className={buttonClass('secondary')}>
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
      <m.div {...block(heroBeat.cue)} className="absolute inset-x-0 bottom-0">
        <div className="container-page">
          <Link to="/#about" aria-label="Scroll to About" className="group relative flex h-24 w-fit items-start pl-6">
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
