import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { Tag } from '@/components/Tag';
import { expertise } from '@/data/expertise';

export function Expertise() {
  return (
    <Section
      id="expertise"
      index="04"
      title="Technical Expertise"
      lead="Grouped by what I can build with it, not by how many logos fit in a row."
    >
      <div className="grid gap-x-14 gap-y-14 md:grid-cols-2">
        {expertise.map((group, i) => (
          <Reveal as="article" key={group.id} delay={(i % 2) * 0.08} className="group border-t border-hairline-strong pt-6">
            <h3 className="text-h3 font-medium tracking-tight text-primary transition-colors duration-300 group-hover:text-accent">
              {group.title}
            </h3>
            <p className="mt-3 text-body text-secondary">{group.description}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item} className="max-w-full">
                  <Tag>{item}</Tag>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
