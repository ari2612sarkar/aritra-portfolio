import type { ReactNode } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { ArrowOut } from '@/components/ArrowOut';
import { GithubIcon } from '@/components/BrandIcons';
import { Comparison } from '@/components/Comparison';
import { CountUp } from '@/components/CountUp';
import { Instrument } from '@/components/Instrument';
import { ProjectImage } from '@/components/ProjectImage';
import { Reveal } from '@/components/Reveal';
import { SignalPath } from '@/components/SignalPath';
import { SplitText } from '@/components/SplitText';
import { StatusBadge } from '@/components/StatusBadge';
import { TransitionLink } from '@/components/TransitionLink';
import type { Project, ProjectMedia } from '@/data/projects';
import { cx, pad2 } from '@/lib/utils';

const STACK_SHOWN = 5;
const secondaryAction =
  'relative z-10 inline-flex min-h-11 items-center gap-2 text-small text-secondary transition-colors hover:text-accent active:opacity-70';

/**
 * One project as a spread rather than a card. Six compositions, chosen by what explains the project
 * best; every one has a diagram drawn from how the project works, and real screenshots where the
 * repository has them.
 *
 * The case-study link is stretched over the whole spread, so anywhere opens it while Source and
 * Live stay separate targets above it.
 */
export function ProjectSpread({ project, index }: { project: Project; index: number }) {
  const { visual, comparisons, media = [] } = project;
  const copy = <Copy project={project} index={index} />;
  const drawing = (height: string) => <Instrument name={visual.instrument} className={height} />;
  let content: ReactNode;

  switch (visual.layout) {
    case 'marquee':
      content = (
        <>
          <Plate aperture="center" caption={visual.caption}>
            {drawing('h-[clamp(27rem,46vw,35rem)]')}
          </Plate>
          <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-6">{copy}</div>
            {media[0] && <Shot media={media[0]} depth={0.05} sizes="(min-width: 1024px) 34rem, 100vw" className="lg:col-span-6 lg:-mt-28 lg:pl-6" />}
          </div>
        </>
      );
      break;
    case 'left':
    case 'right': {
      const left = visual.layout === 'left';
      const chart = comparisons?.[0];
      content = (
        <div className={cx('grid gap-10 lg:grid-cols-12 lg:gap-8', chart ? 'items-start' : 'items-center')}>
          <div className={cx('lg:col-span-7', !left && 'lg:order-2')}>
            <Plate aperture={left ? 'left' : 'right'} caption={visual.caption}>
              {drawing('h-[clamp(25rem,40vw,30rem)]')}
            </Plate>
            {chart && (
              <Reveal className="mt-10 max-w-[34rem] max-lg:hidden lg:ml-auto lg:pr-4">
                <p className="mb-5 text-body font-medium text-primary">{chart.title}, before and after</p>
                <Comparison data={chart} />
                <p className="mt-5 text-meta text-tertiary">{chart.source}</p>
              </Reveal>
            )}
          </div>
          <div data-depth={0.035} className={cx('lg:col-span-5', left ? 'lg:pl-6' : 'lg:order-1 lg:pr-6', chart && 'lg:pt-14')}>
            {copy}
          </div>
        </div>
      );
      break;
    }
    case 'map':
      content = (
        <div className="relative">
          <Plate aperture="center" caption={visual.caption} captionClassName="lg:text-right lg:ml-auto">
            {drawing('h-[clamp(25rem,58vw,46rem)]')}
          </Plate>
          {/* The map is empty on this side, and the copy is laid over it. */}
          <div className="map-copy max-lg:mt-10 lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[44%] lg:items-center lg:pr-20 lg:pb-16 lg:pl-9">{copy}</div>
        </div>
      );
      break;
    case 'layers':
      content = (
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <div className="relative pb-[13%] pl-[9%] sm:pb-[11%]">
              {media[2] && <Shot media={media[2]} bare depth={-0.045} sizes="30rem" className="absolute top-0 right-0 w-[62%] opacity-60 max-sm:hidden" />}
              {media[0] && <Shot media={media[0]} bare sizes="(min-width: 1024px) 38rem, 90vw" className="relative w-full sm:mt-[9%] sm:w-[92%]" />}
              {media[1] && <Shot media={media[1]} bare depth={0.06} sizes="24rem" className="absolute bottom-0 left-0 w-[52%]" />}
            </div>
            <Plate aperture="left" caption={visual.caption} className="mt-6">
              {drawing('h-56 sm:h-60')}
            </Plate>
          </div>
          <div data-depth={0.035} className="lg:col-span-5 lg:pl-6">
            {copy}
          </div>
        </div>
      );
      break;
    case 'grid':
      content = (
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div data-depth={0.03} className="order-2 lg:order-1 lg:col-span-5 lg:pt-10 lg:pr-6">
            {copy}
          </div>
          <div className="order-1 lg:order-2 lg:col-span-7">
            <Plate aperture="right" caption={visual.caption}>
              {drawing('h-[clamp(19rem,30vw,23rem)]')}
            </Plate>
            {media[0] && <Shot media={media[0]} depth={0.05} sizes="(min-width: 1024px) 34rem, 100vw" className="mt-8 lg:mt-10 lg:ml-[14%]" />}
          </div>
        </div>
      );
  }

  return (
    <article className="group relative" data-vt-scope data-host>
      {content}
    </article>
  );
}

/** A drawing on its lit ground, with the sentence that says what it shows. */
export function Plate({
  aperture,
  caption,
  className,
  captionClassName,
  children,
}: {
  /** The side it opens from as it arrives. */
  aperture?: 'center' | 'left' | 'right';
  caption: string;
  className?: string;
  captionClassName?: string;
  children: ReactNode;
}) {
  return (
    <figure className={className}>
      <div data-aperture={aperture} className="plate">
        <div data-zoom={aperture && ''}>{children}</div>
      </div>
      <figcaption className={cx('mt-4 max-w-measure text-small text-tertiary', captionClassName)}>{caption}</figcaption>
    </figure>
  );
}

/** A real screenshot, moving a little against the page. `bare` leaves out its caption. */
function Shot({ media, sizes, depth, bare, className }: { media: ProjectMedia; sizes: string; depth?: number; bare?: boolean; className?: string }) {
  return (
    <figure className={className}>
      <div data-depth={depth}>
        <div className="shot media-zoom">
          <ProjectImage media={media} sizes={sizes} />
        </div>
        {!bare && <figcaption className="mt-4 text-small text-tertiary">{media.caption}</figcaption>}
      </div>
    </figure>
  );
}

function Copy({ project, index }: { project: Project; index: number }) {
  const more = project.stack.length - STACK_SHOWN;
  return (
    <div className="w-full">
      <Reveal className="flex items-center gap-4">
        <span className="font-mono text-meta tabular-nums text-accent">{pad2(index + 1)}</span>
        <StatusBadge status={project.status} />
      </Reveal>
      <h3
        data-vt-title
        aria-label={project.name}
        className="display mt-5 w-fit text-[clamp(2.125rem,1.5rem+2.4vw,3.5rem)] leading-[1.02] text-primary transition-colors duration-300 group-hover:text-accent"
      >
        <SplitText text={project.name} by="letter" />
      </h3>
      <Reveal delay={0.1}>
        <p className="mt-3 font-mono text-meta text-tertiary">{project.category}</p>
        <p className="mt-5 max-w-measure text-body text-secondary">{project.tagline}</p>
      </Reveal>
      <div className="mt-8">
        <SignalPath stages={project.flow} label={`${project.name} pipeline`} />
      </div>
      <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-hairline-strong pt-5">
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
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 pt-5">
        <TransitionLink
          to={`/projects/${project.slug}`}
          data-cursor="card"
          className="inline-flex min-h-11 items-center gap-2 text-small font-medium text-accent after:absolute after:-inset-4 after:z-[1] focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-accent"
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
  );
}
