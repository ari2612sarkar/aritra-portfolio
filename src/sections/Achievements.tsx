import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { achievements } from '@/data/achievements';

export function Achievements() {
  return (
    <Section
      id="achievements"
      index="07"
      title="Achievements"
      lead="Transcribed from my CV. Nothing here is inferred or rounded up."
    >
      <ul className="grid gap-x-14 gap-y-10 md:grid-cols-2">
        {achievements.map((a, i) => (
          <Reveal as="li" by="unroll" key={a.title} delay={(i % 2) * 0.08} className="border-t border-hairline-strong pt-5">
            <p className="flex items-baseline justify-between gap-4 text-meta text-tertiary">
              <span className="text-accent">{a.kind}</span>
              <span className="font-mono tabular-nums">{a.year}</span>
            </p>
            <h3 className="mt-3 text-h4 font-medium text-primary">{a.title}</h3>
            <p className="mt-2 text-body text-secondary">{a.detail}</p>
            <p className="mt-2 text-small text-tertiary">{a.org}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
