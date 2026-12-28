import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { approach } from '@/data/expertise';

export function Approach() {
  return (
    <Section
      id="approach"
      index="05"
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
              <p className="serif-accent text-[clamp(1.625rem,1.3rem+1.4vw,2.375rem)] leading-tight text-primary">
                {a.principle}
              </p>
              <p className="mt-4 max-w-measure-wide text-body text-secondary">{a.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
