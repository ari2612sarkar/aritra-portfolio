import type { ReactNode } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { ArrowOut } from '@/components/ArrowOut';
import { GithubIcon } from '@/components/BrandIcons';
import { Comparison } from '@/components/Comparison';
import { CountUp } from '@/components/CountUp';
import { Edge } from '@/components/Edge';
import { ProjectImage } from '@/components/ProjectImage';
import { SceneView } from '@/components/SceneView';
import { SignalPath } from '@/components/SignalPath';
import { StatusBadge } from '@/components/StatusBadge';
import { TransitionLink } from '@/components/TransitionLink';
import type { Project } from '@/data/projects';
import { cx, pad2 } from '@/lib/utils';

const STACK_SHOWN = 5;
const secondaryAction =
  'relative z-10 inline-flex min-h-11 items-center gap-2 text-small text-secondary transition-colors hover:text-accent active:opacity-70';
const pad = 'p-6 sm:p-7 lg:p-9';
/** Panels round their own corners. Clipping the whole card would cost an extra full-size pass while it tilts. */
const topCorners = 'rounded-t-[calc(1rem-1px)]';

/**
 * One project, laid out around what best explains it. Lead projects get a 3D
 * illustration in one of four compositions; the others keep their screenshot.
 *
 * The card's own link is stretched over it, so anywhere opens the case study
 * while Source and Live stay separate targets above it.
 */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { visual, comparisons, media } = project;
  const image = media?.[0];
  const large = visual && visual.layout !== 'stack';

  const heading = (
    <div>
      <div className="flex items-center justify-between gap-4">
        <StatusBadge status={project.status} />
        <span className="font-mono text-meta tabular-nums text-tertiary">{pad2(index + 1)}</span>
      </div>
      <h3
        data-vt-title
        className={cx(
          'mt-5 w-fit font-medium tracking-tight text-primary transition-colors duration-300 group-hover:text-accent',
          large ? 'text-[clamp(1.75rem,1.3rem+1.7vw,2.75rem)] leading-tight' : 'text-h3',
        )}
      >
        {project.name}
      </h3>
      <p className="mt-1.5 font-mono text-meta text-tertiary">{project.category}</p>
      <p className="mt-4 max-w-measure text-body text-secondary">{project.tagline}</p>
    </div>
  );

  const evidence = (
    <>
      <SignalPath stages={project.flow} label={`${project.name} pipeline`} />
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
    </>
  );

  const footer = <Footer project={project} />;
  const body = (
    <div className={cx('flex flex-1 flex-col', pad)}>
      {heading}
      <div className="mt-7">{evidence}</div>
      {footer}
    </div>
  );

  let content: ReactNode;
  if (!visual) {
    content = (
      <>
        {image && (
          <div className={cx('media-zoom border-b border-hairline', topCorners)}>
            <ProjectImage media={image} sizes="(min-width: 1024px) 34rem, 100vw" />
          </div>
        )}
        {body}
      </>
    );
  } else if (visual.layout === 'stack') {
    content = (
      <>
        <Illustration visual={visual} scene="h-[clamp(14rem,30vw,21rem)]" className={cx('border-b', topCorners)} light="30%" />
        {body}
      </>
    );
  } else if (visual.layout === 'banner') {
    content = (
      <>
        <Illustration visual={visual} scene="h-[clamp(14rem,34vw,27rem)]" className={cx('border-b', topCorners)} />
        <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[1.08fr_1fr]">
          {body}
          {image && (
            <div className={cx('flex flex-col justify-center border-hairline max-lg:border-t lg:border-l', pad)}>
              <div className="media-zoom rounded-xl border border-hairline">
                <ProjectImage media={image} sizes="(min-width: 1024px) 30rem, 100vw" />
              </div>
              <p className="mt-4 text-small text-tertiary">{image.caption}</p>
            </div>
          )}
        </div>
      </>
    );
  } else if (visual.layout === 'panorama') {
    content = (
      <>
        <Illustration visual={visual} scene="h-[clamp(14rem,36vw,28rem)]" className={cx('border-b', topCorners)} light="80%" />
        <div className={cx('grid gap-x-14 gap-y-7 lg:grid-cols-2', pad)}>
          {heading}
          <div className="flex flex-col lg:pt-1.5">
            {evidence}
            {footer}
          </div>
        </div>
      </>
    );
  } else {
    const chart = comparisons?.[0];
    content = (
      <div className={cx('flex flex-1 flex-col lg:grid', chart ? 'lg:grid-cols-[1.12fr_1fr]' : 'lg:grid-cols-[1fr_1.12fr]')}>
        <Illustration
          visual={visual}
          scene="h-[clamp(14rem,34vw,23rem)] lg:h-auto lg:min-h-80 lg:flex-1"
          className={cx(
            'max-lg:rounded-t-[calc(1rem-1px)] max-lg:border-b',
            chart ? 'lg:rounded-l-[calc(1rem-1px)] lg:border-r' : 'lg:order-2 lg:rounded-r-[calc(1rem-1px)] lg:border-l',
          )}
          light={chart ? '25%' : '75%'}
        >
          {chart && (
            <div className="hidden border-t border-hairline px-9 pt-7 pb-8 lg:block">
              <p className="mb-5 text-body font-medium text-primary">{chart.title}, before and after</p>
              <Comparison data={chart} />
              <p className="mt-5 text-meta text-tertiary">{chart.source}</p>
            </div>
          )}
        </Illustration>
        {body}
      </div>
    );
  }

  return (
    <article className="lift group h-full" data-vt-scope data-scene-host>
      <Edge />
      <div className="flex h-full flex-col">{content}</div>
    </article>
  );
}

/** A scene with the sentence that says what it shows. */
export function Illustration({
  visual,
  scene,
  className,
  light,
  children,
}: {
  visual: NonNullable<Project['visual']>;
  /** Size of the scene inside the panel. */
  scene: string;
  className?: string;
  /** Horizontal position of the panel's light. */
  light?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cx('scene-panel flex flex-col border-hairline', className)}
      style={{ '--lx': light } as React.CSSProperties}
    >
      <SceneView name={visual.scene} className={scene} />
      <p className="max-w-measure px-6 pt-1 pb-6 text-small text-secondary sm:px-7 lg:px-9 lg:pb-7">{visual.caption}</p>
      {children}
    </div>
  );
}

function Footer({ project }: { project: Project }) {
  const more = project.stack.length - STACK_SHOWN;
  return (
    <>
      <p className="mt-6 text-meta text-tertiary">
        <span className="sr-only">Built with </span>
        {project.stack.slice(0, STACK_SHOWN).join(' · ')}
        {more > 0 && ` · +${more} more`}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-1 pt-5">
        <TransitionLink
          to={`/projects/${project.slug}`}
          data-cursor="card"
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
    </>
  );
}
