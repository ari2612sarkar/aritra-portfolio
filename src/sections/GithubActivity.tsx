import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import { Section } from '@/components/Section';
import { GithubIcon } from '@/components/BrandIcons';
import { ButtonLink } from '@/components/Button';
import { githubStats, repoHighlights } from '@/data/github';
import { profile } from '@/data/profile';
import { staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';

export function GithubActivity() {
  return (
    <Section
      id="github"
      index="06"
      title="GitHub Activity"
      lead="Twelve of twenty-nine public repositories. Test counts were read from each repository's own suite."
    >
      {/* Stats */}
      <motion.dl
        variants={staggerContainer(0.07)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="mb-10 grid gap-px overflow-hidden rounded-xl border border-hairline bg-[color:var(--hairline)] sm:grid-cols-2 lg:grid-cols-4"
      >
        {githubStats.map((s) => (
          <motion.div key={s.label} variants={staggerItem} className="bg-[color:var(--surface)] p-5">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-tertiary">{s.label}</dt>
            <dd className="mt-2 text-xl font-medium tracking-tight text-primary">{s.value}</dd>
          </motion.div>
        ))}
      </motion.dl>

      {/* Repo list */}
      <motion.ul
        variants={staggerContainer(0.05)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="divide-y divide-[color:var(--hairline)] overflow-hidden rounded-xl border border-hairline"
      >
        {repoHighlights.map((r) => (
          <motion.li key={r.name} variants={staggerItem}>
            <div className="group flex flex-col gap-3 bg-[color:var(--surface)] p-5 transition-colors duration-300 hover:bg-[color:var(--surface-raised)] sm:flex-row sm:items-center sm:gap-6">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <a
                    href={r.repo}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center gap-2 font-mono text-sm text-primary transition-colors group-hover:text-accent"
                  >
                    <GithubIcon size={13} className="shrink-0 text-tertiary" />
                    <span className="truncate">{r.name}</span>
                    <ArrowUpRight size={12} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                  </a>
                  {r.tests ? (
                    <span className="flex items-center gap-1 font-mono text-[10px] text-tertiary">
                      <FlaskConical size={10} aria-hidden />
                      {r.tests} tests
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-secondary">{r.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <span className="font-mono text-[10px] text-tertiary">{r.language}</span>
                {r.caseStudy && (
                  <Link
                    to={`/projects/${r.caseStudy}`}
                    className="font-mono text-[11px] text-tertiary underline decoration-[color:var(--hairline-strong)] underline-offset-4 transition-colors hover:text-accent"
                  >
                    Case study
                  </Link>
                )}
              </div>
            </div>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-8">
        <ButtonLink variant="secondary" href={profile.github} external>
          <GithubIcon size={15} />
          All repositories
          <ArrowUpRight size={14} aria-hidden />
        </ButtonLink>
      </div>
    </Section>
  );
}
