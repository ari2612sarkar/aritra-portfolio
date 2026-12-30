import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { SkillBand } from '@/components/SkillBand';
import { expertise } from '@/data/expertise';
import { skillGroups } from '@/data/skills';

export function Expertise() {
  return (
    <Section
      id="expertise"
      index="04"
      ground="plate"
      title="Technical Expertise"
      lead="The tools first, then what I do with them. Choose a logo to see what it is for and where I used it."
    >
      <div className="skill-bands">
        {skillGroups.map((group, i) => (
          <SkillBand key={group.id} group={group} index={i} />
        ))}
      </div>

      <h3 className="mt-24 text-h3 font-medium text-primary sm:mt-32">What I do with them</h3>
      <div className="mt-10 grid gap-x-14 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {expertise.map((group, i) => (
          <Reveal as="article" key={group.id} delay={(i % 3) * 0.08}>
            <h4 className="text-h4 font-medium text-primary">{group.title}</h4>
            <p className="mt-3 text-small text-secondary">{group.description}</p>
            <ul className="mt-4 space-y-1 font-mono text-meta text-tertiary">
              {group.methods.map((method) => (
                <li key={method}>{method}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
