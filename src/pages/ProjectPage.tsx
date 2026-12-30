import { useEffect, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CircleCheck, ExternalLink } from 'lucide-react';
import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import { ArrowOut } from '@/components/ArrowOut';
import { GithubIcon } from '@/components/BrandIcons';
import { buttonClass, ButtonLink } from '@/components/Button';
import { CodeExcerpt } from '@/components/CodeExcerpt';
import { Comparison } from '@/components/Comparison';
import { CountUp } from '@/components/CountUp';
import { Edge } from '@/components/Edge';
import { Instrument } from '@/components/Instrument';
import { ProjectImage } from '@/components/ProjectImage';
import { Reveal } from '@/components/Reveal';
import { RichText } from '@/components/RichText';
import { SignalPath } from '@/components/SignalPath';
import { SplitText } from '@/components/SplitText';
import { StatusBadge } from '@/components/StatusBadge';
import { Tag } from '@/components/Tag';
import { TransitionLink } from '@/components/TransitionLink';
import { getProject, projects, type Project } from '@/data/projects';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { cx, pad2 } from '@/lib/utils';
import { NotFoundPage } from '@/pages/NotFoundPage';

type Chapter = { id: string; title: string; body: ReactNode };

/** The case study in reading order. Chapters without evidence behind them are left out. */
function chaptersFor(project: Project): Chapter[] {
  const { comparisons, media, snippet } = project;
  const chapters: (Chapter | false | undefined)[] = [
    {
      id: 'results',
      title: 'Measured results',
      body: (
        <>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-9 sm:grid-cols-3">
            {project.metrics.map((metric, i) => (
              <Reveal key={metric.label} delay={(i % 3) * 0.06} className="border-t border-hairline-strong pt-4">
                <dt className="text-small text-secondary">{metric.label}</dt>
                <dd className="mt-2 font-mono text-[clamp(1.25rem,1rem+1vw,1.75rem)] leading-tight font-medium tracking-tight text-accent">
                  <CountUp value={metric.value} />
                </dd>
                {metric.note && <dd className="mt-2 text-meta text-tertiary">{metric.note}</dd>}
              </Reveal>
            ))}
          </dl>
          <p className="mt-9 flex max-w-measure-wide items-start gap-3 text-small text-tertiary">
            <CircleCheck size={17} className="mt-1 shrink-0 text-accent" aria-hidden />
            <span className="min-w-0">
              <span className="text-secondary">How these were verified: </span>
              <RichText text={project.metricsVerified} />
            </span>
          </p>
        </>
      ),
    },
    comparisons && {
      id: 'evidence',
      title: 'Before and after',
      body: (
        <div className={cx('grid gap-6', comparisons.length > 1 && 'xl:grid-cols-2')}>
          {comparisons.map((c) => (
            <Reveal key={c.title} className="flex flex-col rounded-2xl border border-hairline bg-raised p-6 sm:p-7">
              <h3 className="mb-5 text-h4 font-medium text-primary">{c.title}</h3>
              <Comparison data={c} />
              <p className="mt-auto pt-6 text-meta text-tertiary">{c.source}</p>
            </Reveal>
          ))}
        </div>
      ),
    },
    {
      id: 'problem',
      title: 'The problem',
      body: (
        <div className="max-w-measure-wide space-y-10 text-prose text-secondary">
          <Reveal as="p">
            <RichText text={project.problem} />
          </Reveal>
          <Reveal>
            <h3 className="mb-3 text-h4 font-medium text-primary">Why it matters</h3>
            <p>
              <RichText text={project.why} />
            </p>
          </Reveal>
        </div>
      ),
    },
    {
      id: 'architecture',
      title: 'System architecture',
      body: (
        <figure>
          <figcaption className="mb-6 max-w-measure text-prose text-secondary">{project.architecture.caption}</figcaption>
          <div className="overflow-hidden rounded-2xl border border-hairline bg-raised" data-host>
            <div className="plate border-b border-hairline">
              <Instrument name={project.visual.instrument} className="h-[clamp(24rem,38vw,28rem)]" />
            </div>
            <p className="border-b border-hairline p-5 text-small text-secondary sm:px-7">{project.visual.caption}</p>
            <div className="border-b border-hairline p-5 sm:px-7 sm:py-6">
              <SignalPath stages={project.flow} label="Pipeline stages" />
            </div>
            <ArchitectureDiagram
              diagram={project.architecture.diagram}
              label={`${project.name} architecture diagram`}
            />
          </div>
        </figure>
      ),
    },
    {
      id: 'built',
      title: 'What I built',
      body: (
        <ol className="max-w-measure-wide space-y-7">
          {project.built.map((item, i) => (
            <Reveal as="li" key={item} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 text-prose text-secondary">
              <span className="pt-[0.32em] font-mono text-meta tabular-nums text-accent" aria-hidden>
                {pad2(i + 1)}
              </span>
              <p>
                <RichText text={item} />
              </p>
            </Reveal>
          ))}
        </ol>
      ),
    },
    media && {
      id: 'interface',
      title: 'What it looks like',
      body: (
        <div className="space-y-10">
          {media.map((shot) => (
            <Reveal key={shot.file}>
              <figure>
                <div className="media-zoom rounded-2xl border border-hairline">
                  <ProjectImage media={shot} sizes="(min-width: 1024px) 50rem, 100vw" />
                </div>
                <figcaption className="mt-4 max-w-measure-wide text-small text-tertiary">{shot.caption}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      ),
    },
    {
      id: 'decisions',
      title: 'Implementation decisions',
      body: (
        <div className="max-w-measure-wide">
          {project.decisions.map((d) => (
            <Reveal as="article" key={d.title} className="border-t border-hairline-strong py-8 first:border-t-0 first:pt-0 last:pb-0">
              <h3 className="text-h3 font-medium tracking-tight text-primary">{d.title}</h3>
              <p className="mt-3 text-prose text-secondary">
                <RichText text={d.body} />
              </p>
            </Reveal>
          ))}
        </div>
      ),
    },
    snippet && {
      id: 'code',
      title: 'In the code',
      body: (
        <Reveal>
          <CodeExcerpt snippet={snippet} repo={project.repo} />
        </Reveal>
      ),
    },
    {
      id: 'challenges',
      title: 'Engineering challenges',
      body: (
        <div className="max-w-measure-wide space-y-6">
          {project.challenges.map((c) => (
            <Reveal as="article" key={c.challenge} className="rounded-2xl border border-hairline bg-raised">
              <div className="p-6 sm:p-7">
                <h3 className="text-meta font-medium text-ember">Challenge</h3>
                <p className="mt-2 text-h4 text-primary">
                  <RichText text={c.challenge} />
                </p>
              </div>
              <div className="border-t border-hairline p-6 sm:p-7">
                <h3 className="text-meta font-medium text-accent">Resolution</h3>
                <p className="mt-2 text-prose text-secondary">
                  <RichText text={c.resolution} />
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      ),
    },
    {
      id: 'scope',
      title: 'Scope and limitations',
      body: (
        <div className="max-w-measure-wide">
          <Reveal className="border-l-2 border-ember pl-6 sm:pl-8">
            <p className="text-prose text-primary">What this project does not claim or demonstrate.</p>
            <ul className="mt-5 space-y-4 text-body text-secondary">
              {project.limitations.map((l) => (
                <li key={l} className="flex gap-3.5">
                  <span className="mt-[0.72em] h-1 w-1 shrink-0 rounded-full bg-ember" aria-hidden />
                  <span className="min-w-0">
                    <RichText text={l} />
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="mt-12">
            <h3 className="text-h3 font-medium tracking-tight text-primary">What I’d do next</h3>
            <ul className="mt-5 space-y-4 text-body text-secondary">
              {project.next.map((n) => (
                <li key={n} className="flex gap-3.5">
                  <ArrowRight size={16} className="mt-[0.35em] shrink-0 text-accent" aria-hidden />
                  <span className="min-w-0">
                    <RichText text={n} />
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      ),
    },
  ];
  return chapters.filter((c): c is Chapter => Boolean(c));
}

// Fixed at module level so the scroll observers are not rebuilt on each render.
const chaptersBySlug = Object.fromEntries(projects.map((p) => [p.slug, chaptersFor(p)]));
const chapterIds = Object.fromEntries(
  Object.entries(chaptersBySlug).map(([slug, chapters]) => [slug, chapters.map((c) => c.id)]),
);

export function ProjectPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const project = getProject(slug);
  // Keyed so each case study mounts fresh and plays its own reveals.
  return project ? <CaseStudy key={slug} project={project} /> : <NotFoundPage />;
}

function CaseStudy({ project }: { project: Project }) {
  const chapters = chaptersBySlug[project.slug];
  const active = useScrollSpy(chapterIds[project.slug], project.slug);

  useEffect(() => {
    const previous = document.title;
    document.title = `${project.name} Case Study · Aritra Sarkar`;
    // index.html names the home page as the original of every address; a case study is its own.
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const home = canonical?.href;
    if (canonical && home) canonical.href = new URL(`projects/${project.slug}`, home).href;
    return () => {
      document.title = previous;
      if (canonical && home) canonical.href = home;
    };
  }, [project]);

  const index = projects.indexOf(project);
  const adjacent = [
    { label: 'Previous project', project: projects.at(index - 1)!, back: true },
    { label: 'Next project', project: projects[(index + 1) % projects.length], back: false },
  ];

  const actions = (
    <>
      <ButtonLink variant="secondary" href={project.repo} external>
        <GithubIcon size={17} />
        View source
        <ArrowOut />
      </ButtonLink>
      {project.liveUrl && (
        <ButtonLink href={project.liveUrl} external>
          <ExternalLink size={16} aria-hidden />
          {project.liveLabel ?? 'Live demo'}
        </ButtonLink>
      )}
    </>
  );

  return (
    <main id="main" tabIndex={-1} className="relative pt-28 sm:pt-32">
      <header className="relative border-b border-hairline">
        <div
          className="grid-texture pointer-events-none absolute inset-x-0 -top-32 bottom-0 [mask-image:radial-gradient(80%_90%_at_20%_10%,#000,transparent)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 -top-32 bottom-0 bg-[radial-gradient(80%_80%_at_15%_0%,var(--glow),transparent_70%)]"
          aria-hidden
        />
        <div className="container-page relative pb-14 sm:pb-16">
          <TransitionLink
            to="/#projects"
            className="group inline-flex min-h-11 items-center gap-2 text-small text-secondary transition-colors hover:text-accent"
          >
            <ArrowLeft size={16} className="transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
            Back to projects
          </TransitionLink>

          <div className="mt-7 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <StatusBadge status={project.status} />
                <span className="font-mono text-meta text-tertiary">{project.period}</span>
              </div>
              <h1 className="display vt-title mt-5 text-[clamp(2.25rem,1.4rem+4vw,4.75rem)] leading-none text-primary">
                {project.name}
              </h1>
              <p className="mt-4 font-mono text-meta text-tertiary">{project.category}</p>
              <p className="mt-6 max-w-measure-wide text-[clamp(1.125rem,1rem+0.5vw,1.4375rem)] leading-normal text-secondary">
                {project.tagline}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>
            </div>
            <div>
              <p className="text-meta text-tertiary">Built with</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <li key={s}>
                    <Tag>{s}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page grid gap-x-16 pt-14 pb-24 sm:pt-20 lg:grid-cols-[12.5rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-28">
            <p className="text-meta text-tertiary">On this page</p>
            <ul className="mt-3 border-l border-hairline">
              {chapters.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`#${c.id}`}
                    aria-current={active === c.id ? 'location' : undefined}
                    className={cx(
                      '-ml-px block border-l py-1.5 pl-4 text-small transition-colors duration-300',
                      active === c.id
                        ? 'border-accent text-primary'
                        : 'border-transparent text-tertiary hover:border-hairline-strong hover:text-primary',
                    )}
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0 space-y-20 sm:space-y-28">
          {chapters.map((c) => (
            <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-28">
              <h2 id={`${c.id}-title`} className="display mb-8 text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight text-primary">
                <SplitText text={c.title} />
              </h2>
              {c.body}
            </section>
          ))}
        </div>
      </div>

      <nav aria-label="More case studies" className="container-page pb-28">
        <div className="grid gap-6 sm:grid-cols-2">
          {adjacent.map(({ label, project: p, back }) => {
            const Arrow = back ? ArrowLeft : ArrowRight;
            return (
              <Reveal key={label}>
                <div data-vt-scope className="h-full">
                  <TransitionLink
                    to={`/projects/${p.slug}`}
                    rel={back ? 'prev' : 'next'}
                    className={cx('lift group flex h-full flex-col gap-8 p-6 sm:p-7', !back && 'sm:items-end sm:text-right')}
                  >
                    <Edge />
                    <span className="flex items-center gap-2 text-small text-tertiary">
                      {back && <Arrow size={16} className="transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />}
                      {label}
                      {!back && <Arrow size={16} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />}
                    </span>
                    <span
                      data-vt-title
                      className="display w-fit text-h3 text-primary transition-colors duration-300 group-hover:text-accent"
                    >
                      {p.name}
                    </span>
                  </TransitionLink>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <TransitionLink to="/#projects" className={buttonClass('primary', 'group')}>
            <ArrowLeft size={16} className="transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
            Back to all projects
          </TransitionLink>
          {actions}
        </div>
      </nav>
    </main>
  );
}
