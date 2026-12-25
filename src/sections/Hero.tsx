import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons';
import { SignalLattice } from '@/components/SignalLattice';
import { ButtonLink, Button } from '@/components/Button';
import { focusAreas, profile } from '@/data/profile';
import { heroLine, staggerContainer } from '@/lib/motion';
import { asset, scrollToSection } from '@/lib/utils';

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-28 sm:pt-32"
    >
      {/* Layered background: lattice, grid texture, radial falloff */}
      <SignalLattice className="pointer-events-auto absolute inset-0 h-full w-full opacity-70" />
      <div className="grid-texture pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 0%, transparent 20%, var(--surface) 78%)',
        }}
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible">
          {/* Eyebrow */}
          <motion.div variants={heroLine} className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--accent)] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]" />
            </span>
            <span className="eyebrow">{profile.name}</span>
            <span className="text-tertiary" aria-hidden>
              ·
            </span>
            <span className="eyebrow">{profile.institution}</span>
          </motion.div>

          {/* Headline — each line masked and risen independently */}
          <h1 className="display text-[clamp(2.5rem,6.6vw,5.25rem)] text-primary">
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span variants={heroLine} className="block">
                {profile.headline}
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span variants={heroLine} className="block">
                Engineering{' '}
                <span className="serif-accent text-accent">what comes next.</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={heroLine}
            className="mt-7 max-w-2xl text-base leading-relaxed text-secondary sm:text-lg"
          >
            {profile.summary}
          </motion.p>

          {/* Focus areas */}
          <motion.ul
            variants={heroLine}
            className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5"
            aria-label="Core engineering focus"
          >
            {focusAreas.map((area) => (
              <li key={area} className="flex items-center gap-2 font-mono text-[11px] text-tertiary">
                <span className="h-px w-4 bg-[color:var(--accent)]/50" aria-hidden />
                {area}
              </li>
            ))}
          </motion.ul>

          {/* Actions */}
          <motion.div variants={heroLine} className="mt-9 flex flex-wrap items-center gap-3">
            <Button onClick={() => scrollToSection('projects')}>
              View Projects
              <ArrowUpRight size={15} aria-hidden />
            </Button>
            <Button variant="secondary" onClick={() => scrollToSection('experience')}>
              Explore Experience
            </Button>
            <ButtonLink variant="secondary" href={asset(profile.resumePath)} download>
              <Download size={15} aria-hidden />
              Resume
            </ButtonLink>

            <span className="mx-1 hidden h-5 w-px bg-[color:var(--hairline-strong)] sm:block" aria-hidden />

            <div className="flex items-center gap-2">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="GitHub profile"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-secondary transition-all duration-300 hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:text-accent"
              >
                <GithubIcon size={16} />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="LinkedIn profile"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-secondary transition-all duration-300 hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:text-accent"
              >
                <LinkedinIcon size={16} />
              </a>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        onClick={() => scrollToSection('about')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-tertiary transition-colors hover:text-accent sm:flex"
        aria-label="Scroll to About"
      >
        <span className="eyebrow">Scroll</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown size={14} aria-hidden />
        </motion.span>
      </motion.button>
    </section>
  );
}
