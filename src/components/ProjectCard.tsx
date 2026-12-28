import { ArrowRight, ExternalLink } from 'lucide-react';
import { ArrowOut } from '@/components/ArrowOut';
import { GithubIcon } from '@/components/BrandIcons';
import { Comparison } from '@/components/Comparison';
import { CountUp } from '@/components/CountUp';
import { ProjectImage } from '@/components/ProjectImage';
import { SignalPath } from '@/components/SignalPath';
import { StatusBadge } from '@/components/StatusBadge';
import { TransitionLink } from '@/components/TransitionLink';
import type { Project } from '@/data/projects';
import { cx, pad2, trackPointer } from '@/lib/utils';

const STACK_SHOWN = 5;
const secondaryAction =
  'relative z-10 inline-flex min-h-11 items-center gap-2 text-small text-secondary transition-colors hover:text-accent active:opacity-70';

/**
 * The card's own link is stretched over it, so anywhere opens the case study
 * while Source and Live stay separate targets above it.
 */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { lead, comparisons, media } = project;
  const more = project.stack.length - STACK_SHOWN;
  const image = media?.[0];

  return (
    <article className="lift group h-full" onPointerMove={trackPointer} data-vt-scope>
      <div className={cx('flex h-full flex-col overflow-hidden rounded-[inherit]', lead && 'lg:grid lg:grid-cols-[1.08fr_1fr]')}>
        {/* Visual: a real screenshot, or a real measurement. Cards with neither show none. */}
        {image && !lead && (
          <div className="media-zoom border-b border-hairline">
            <ProjectImage media={image} sizes="(min-width: 1024px) 34rem, 100vw" />
          </div>
        )}
        {image && lead && (
          <div className="flex flex-col justify-center border-hairline max-lg:border-b lg:order-2 lg:border-l lg:p-9">
            <div className="media-zoom border-hairline lg:rounded-xl lg:border">
              <ProjectImage media={image} sizes="(min-width: 1024px) 30rem, 100vw" />
            </div>
            <p className="mt-5 hidden text-small text-tertiary lg:block">{image.caption}</p>
          </div>
        )}
        {lead && !image && comparisons && (
          <div className="hidden flex-col justify-center border-l border-hairline p-9 lg:order-2 lg:flex">
            <p className="mb-6 text-h4 font-medium text-primary">{comparisons[0].title}, before and after</p>
            <Comparison data={comparisons[0]} />
            <p className="mt-6 text-meta text-tertiary">{comparisons[0].source}</p>
          </div>
        )}

        <div className={cx('flex flex-1 flex-col p-6 sm:p-7', lead && 'lg:p-9')}>
          <div className="flex items-center justify-between gap-4">
            <StatusBadge status={project.status} />
            <span className="font-mono text-meta tabular-nums text-tertiary">{pad2(index + 1)}</span>
          </div>

          <h3
            data-vt-title
            className={cx(
              'mt-5 w-fit font-medium tracking-tight text-primary transition-colors duration-300 group-hover:text-accent',
              lead ? 'text-[clamp(1.625rem,1.3rem+1.2vw,2.25rem)] leading-tight' : 'text-h3',
            )}
          >
            {project.name}
          </h3>
          <p className="mt-1.5 font-mono text-meta text-tertiary">{project.category}</p>
          <p className="mt-4 text-body text-secondary">{project.tagline}</p>

          <div className="mt-7">
            <SignalPath stages={project.flow} label={`${project.name} pipeline`} />
          </div>

          <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-hairline pt-5">
            {project.metrics.slice(0, 3).map((metric) => (
              <div key={metric.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-meta text-tertiary">{metric.label}</dt>
                <dd className="font-mono text-[clamp(1rem,0.9rem+0.4vw,1.25rem)] leading-snug font-medium text-primary">
                  <CountUp value={metric.value} />
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-6 text-meta text-tertiary">
            <span className="sr-only">Built with </span>
            {project.stack.slice(0, STACK_SHOWN).join(' · ')}
            {more > 0 && ` · +${more} more`}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-1 pt-5">
            <TransitionLink
              to={`/projects/${project.slug}`}
              className="inline-flex min-h-11 items-center gap-2 text-small font-medium text-accent after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-accent"
            >
              Read case study
              <span className="sr-only">: {project.name}</span>
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </TransitionLink>
            <a href={project.repo} target="_blank" rel="noreferrer noopener" className={secondaryAction}>
              <GithubIcon size={16} />
              Source
              <span className="sr-only"> of {project.name} on GitHub</span>
              <ArrowOut size={13} />
            </a>
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer noopener" className={secondaryAction}>
                <ExternalLink size={15} aria-hidden />
                Live demo
                <span className="sr-only"> of {project.name}</span>
                <ArrowOut size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
