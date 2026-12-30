import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { approach } from '@/data/expertise';

export function Approach() {
  return (
    <Section
      id="approach"
      index="05"
      form="waves"
      title="Engineering Approach"
      lead="Four positions I keep returning to, each one taken from something that broke."
    >
      <div className="border-b border-hairline-strong">
        {approach.map((a) => (
          <Reveal
            as="article"
            key={a.id}
            className="grid gap-x-10 gap-y-3 border-t border-hairline-strong py-9 sm:py-12 lg:grid-cols-[11.5rem_minmax(0,1fr)]"
          >
            <h3 className="text-body font-medium text-accent lg:pt-2">{a.title}</h3>
            <div>
              <p data-shift={7} className="serif-accent text-[clamp(1.875rem,1.3rem+2.6vw,3.5rem)] leading-[1.08] text-balance text-primary">
                {a.principle}
              </p>
              <p className="mt-5 max-w-measure-wide text-body text-secondary">{a.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
