import { motion } from 'framer-motion';
import { Section } from '@/components/Section';
import { Tag } from '@/components/Tag';
import { expertise } from '@/data/expertise';
import { staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';

export function Expertise() {
  return (
    <Section
      id="expertise"
      index="04"
      title="Technical Expertise"
      lead="Grouped by what I can build with it, not by how many logos fit in a row."
    >
      <motion.div
        variants={staggerContainer(0.07)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="grid gap-px overflow-hidden rounded-2xl border border-hairline bg-[color:var(--hairline)] sm:grid-cols-2 lg:grid-cols-3"
      >
        {expertise.map((group, i) => (
          <motion.article
            key={group.id}
            variants={staggerItem}
            className="group relative bg-[color:var(--surface)] p-7 transition-colors duration-500 hover:bg-[color:var(--surface-raised)]"
          >
            <span className="eyebrow tabular-nums">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-3 text-lg font-medium leading-snug text-primary">{group.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-secondary">{group.description}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <Tag key={item}>{item}</Tag>
              ))}
            </div>
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[color:var(--accent)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
              aria-hidden
            />
          </motion.article>
        ))}
      </motion.div>
    </Section>
  );
}
