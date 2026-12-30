import { ArrowRight } from 'lucide-react';
import { ArrowOut } from '@/components/ArrowOut';
import { GithubIcon } from '@/components/BrandIcons';
import { ButtonLink } from '@/components/Button';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { TransitionLink } from '@/components/TransitionLink';
import { githubStats, repoHighlights } from '@/data/github';
import { profile } from '@/data/profile';

export function GithubActivity() {
  return (
    <Section
      id="github"
      index="06"
      form="branches"
      title="GitHub Activity"
      lead="Twelve of twenty-nine public repositories. Test counts were read from each repository’s own suite."
    >
      <dl className="mb-14 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
        {githubStats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.06} className="flex flex-col-reverse justify-end border-t border-hairline-strong pt-4">
            <dt className="mt-1.5 text-small text-tertiary">{s.label}</dt>
            <dd className="text-h3 font-medium tracking-tight text-primary">{s.value}</dd>
          </Reveal>
        ))}
      </dl>

      <ul className="border-b border-hairline">
        {repoHighlights.map((r) => (
          <Reveal
            as="li"
            by="slide"
            key={r.name}
            className="grid gap-x-10 gap-y-3 border-t border-hairline py-6 md:grid-cols-[minmax(0,1fr)_20rem] md:items-center"
          >
            <div className="min-w-0">
              <a
                href={r.repo}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex max-w-full items-center gap-2.5 font-mono text-small text-primary transition-colors hover:text-accent active:opacity-70"
              >
                <span className="truncate">{r.name}</span>
                <ArrowOut size={14} />
              </a>
              <p className="mt-1.5 max-w-measure-wide text-body text-secondary">{r.description}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
              <p className="text-meta text-tertiary">
                {r.language}
                {r.tests ? ` · ${r.tests} tests` : ''}
              </p>
              {r.caseStudy && (
                <TransitionLink
                  to={`/projects/${r.caseStudy}`}
                  className="group inline-flex min-h-9 items-center gap-1.5 text-small text-primary transition-colors hover:text-accent"
                >
                  Case study
                  <span className="sr-only"> for {r.name}</span>
                  <ArrowRight size={14} className="text-accent transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </TransitionLink>
              )}
            </div>
          </Reveal>
        ))}
      </ul>

      <div className="mt-10">
        <ButtonLink variant="secondary" href={profile.github} external>
          <GithubIcon size={17} />
          All repositories
          <ArrowOut />
        </ButtonLink>
      </div>
    </Section>
  );
}
