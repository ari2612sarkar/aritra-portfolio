import { FileText } from 'lucide-react';
import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import { ArrowOut } from '@/components/ArrowOut';
import { ProjectImage } from '@/components/ProjectImage';
import { Reveal } from '@/components/Reveal';
import { SplitText } from '@/components/SplitText';
import { publishedResearch, type PublishedResearch } from '@/data/research';
import { asset } from '@/lib/utils';

/**
 * Academic work, set like a paper rather than a product: a title page, then numbered parts. Renders
 * nothing at all until data/research.ts has an entry with a title and a summary.
 */
export function ResearchProjects() {
  if (!publishedResearch.length) return null;
  return (
    <section id="research" aria-labelledby="research-title" className="mt-32 scroll-mt-24 border-t border-hairline-strong pt-14 sm:mt-44">
      <h3 id="research-title" className="display text-[clamp(2rem,1.4rem+2.4vw,3.25rem)] leading-[1.04] text-primary">
        <SplitText text="Research & Academic Projects" />
      </h3>
      <div className="mt-14 space-y-24">
        {publishedResearch.map((item) => (
          <Paper key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

/** One row at a common height on a wide screen. On a phone the upright works share a row and each wide one has its own. */
function Artworks({ items, credit }: NonNullable<PublishedResearch['artworks']>) {
  return (
    <figure className="mt-16 sm:mt-20">
      <ul className="grid grid-cols-3 gap-x-3 gap-y-6 sm:flex sm:gap-x-4 lg:gap-x-5">
        {items.map((work, i) => {
          const wide = work.width > work.height;
          return (
            <li
              key={work.file}
              data-depth={i % 2 ? 0.035 : 0.012}
              className={wide ? 'max-sm:order-1 max-sm:col-span-3' : undefined}
              style={{ flex: `${(work.width / work.height).toFixed(3)} 1 0%` }}
            >
              <Reveal by="unroll" delay={i * 0.09}>
                <img
                  src={asset(`images/${work.file}.webp`)}
                  alt=""
                  width={work.width}
                  height={work.height}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full"
                />
                <p className="mt-3 text-meta text-secondary">{work.title}</p>
                <p className="text-meta text-tertiary">{work.detail}</p>
              </Reveal>
            </li>
          );
        })}
      </ul>
      <figcaption className="mt-7 text-small text-tertiary">{credit}</figcaption>
    </figure>
  );
}

function Paper({ item }: { item: PublishedResearch }) {
  const facts = [
    ['Supervisor', item.supervisor],
    ['Department', item.department],
    ['Institution', item.institution],
    ['Period', item.period],
    ['Stage', item.stage],
    ['Built with', item.stack?.join(', ')],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const parts = [
    item.methodology?.length && {
      title: 'Methodology',
      body: (
        <ol className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {item.methodology.map((step) => (
            <li key={step.title}>
              <p className="text-h4 font-medium text-primary">{step.title}</p>
              <p className="mt-2 text-body text-secondary">{step.body}</p>
            </li>
          ))}
        </ol>
      ),
    },
    item.diagram && {
      title: 'Design',
      body: (
        <figure>
          <figcaption className="mb-5 max-w-measure text-body text-secondary">{item.diagram.caption}</figcaption>
          <div className="overflow-hidden border border-hairline">
            <ArchitectureDiagram diagram={item.diagram.text} label={`${item.title}: diagram`} />
          </div>
        </figure>
      ),
    },
    item.figures?.length && {
      title: 'Figures',
      body: (
        <div className="grid gap-8 sm:grid-cols-2">
          {item.figures.map((figure) => (
            <figure key={figure.file}>
              <ProjectImage media={figure} sizes="(min-width: 640px) 24rem, 100vw" />
              <figcaption className="mt-3 text-small text-tertiary">{figure.caption}</figcaption>
            </figure>
          ))}
        </div>
      ),
    },
    item.results?.length && {
      title: 'Results',
      body: (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 sm:gap-x-10">
          {item.results.map((r) => (
            <div key={r.label} className="border-t border-hairline-strong pt-4">
              <dt className="text-small text-secondary">{r.label}</dt>
              <dd className="serif-accent mt-1 text-[2rem] leading-tight text-primary">{r.value}</dd>
              {r.note && <dd className="mt-1 text-meta text-tertiary">{r.note}</dd>}
            </div>
          ))}
        </dl>
      ),
    },
    item.open?.length && {
      title: 'Still open',
      body: (
        <ul className="max-w-measure-wide">
          {item.open.map((line) => (
            <li key={line} className="border-b border-hairline py-4 text-body text-secondary first:border-t">
              {line}
            </li>
          ))}
        </ul>
      ),
    },
  ].filter((p) => Boolean(p)) as { title: string; body: React.ReactNode }[];

  return (
    <article>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-8">
          <p className="font-mono text-meta text-accent">{item.programme}</p>
          <h4 className="serif-accent mt-4 text-[clamp(1.875rem,1.3rem+2.4vw,3.25rem)] leading-[1.1] text-balance text-primary">{item.title}</h4>
          <p className="mt-6 max-w-measure-wide text-prose text-secondary">{item.summary}</p>
          {item.documents?.length ? (
            <ul className="mt-7 flex flex-wrap gap-x-7">
              {item.documents.map((doc) => {
                const outside = /^https?:/.test(doc.href);
                return (
                  <li key={doc.href}>
                    <a
                      href={outside ? doc.href : asset(doc.href)}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex min-h-11 items-center gap-2 text-small font-medium text-accent"
                    >
                      <FileText size={16} aria-hidden />
                      {doc.label}
                      <ArrowOut size={13} />
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </Reveal>
        <Reveal by="unroll" className="h-fit lg:col-span-4">
          <dl className="border-y border-hairline-strong">
            {facts.map(([label, value]) => (
              <div key={label} className="border-b border-hairline py-4 last:border-b-0">
                <dt className="text-meta text-tertiary">{label}</dt>
                <dd className="mt-0.5 text-body text-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
      {item.artworks && <Artworks {...item.artworks} />}
      {parts.map((part, i) => (
        <Reveal key={part.title} className="mt-14 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <h5 className="font-mono text-meta text-tertiary lg:col-span-3">
            <span className="tabular-nums">{i + 1}</span> {part.title}
          </h5>
          <div className="min-w-0 lg:col-span-9">{part.body}</div>
        </Reveal>
      ))}
    </article>
  );
}
