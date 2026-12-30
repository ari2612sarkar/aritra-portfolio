import { ArrowOut } from '@/components/ArrowOut';
import { GithubIcon } from '@/components/BrandIcons';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { thesis } from '@/data/thesis';
import { asset, cx } from '@/lib/utils';

/** The bachelor thesis, set like a paper's title page so it does not read as a job or a product. */
export function Thesis() {
  return (
    <Section id="btp-1" index="04" title={thesis.name} lead={thesis.programme}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-8">
          <h3 className="serif-accent max-w-[34ch] text-[clamp(1.625rem,1.2rem+1.7vw,2.5rem)] leading-[1.16] text-balance text-primary">{thesis.title}</h3>
          <p className="mt-6 max-w-measure-wide text-prose text-secondary">{thesis.summary}</p>
          <a
            href={thesis.repository.href}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-small font-medium text-accent"
          >
            <GithubIcon size={16} />
            {thesis.repository.label}
            <ArrowOut size={13} />
          </a>
        </Reveal>
        <Reveal by="unroll" className="h-fit lg:col-span-4">
          <dl className="border-y border-hairline-strong">
            {thesis.facts.map(([label, value]) => (
              <div key={label} className="border-b border-hairline py-3.5 last:border-b-0">
                <dt className="text-meta text-tertiary">{label}</dt>
                <dd className="mt-0.5 text-body text-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      {/* One row at a common height. A phone shows the upright works only, which fit side by side. */}
      <figure className="mt-14 sm:mt-16">
        <ul className="flex gap-x-3 sm:gap-x-4 lg:gap-x-5">
          {thesis.artworks.map((work, i) => (
            <li
              key={work.file}
              data-depth={i % 2 ? 0.035 : 0.012}
              className={cx(work.width > work.height && 'max-sm:hidden')}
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
          ))}
        </ul>
        <figcaption className="mt-6 text-small text-tertiary">{thesis.credit}</figcaption>
      </figure>

      <ul className="mt-14 grid gap-x-10 gap-y-8 sm:mt-16 md:grid-cols-3">
        {thesis.work.map((item, i) => (
          <Reveal as="li" key={item.title} delay={i * 0.08}>
            <h4 className="text-h4 font-medium text-primary">{item.title}</h4>
            <p className="mt-2 text-body text-secondary">{item.body}</p>
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-12">
        <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-3">
          {thesis.results.map((r) => (
            <div key={r.label} className="border-t border-hairline-strong pt-4">
              <dt className="text-small text-secondary">{r.label}</dt>
              <dd className="serif-accent mt-1 text-[2rem] leading-tight text-primary">{r.value}</dd>
              <dd className="mt-1 text-meta text-tertiary">{r.note}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  );
}
