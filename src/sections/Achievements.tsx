import { motion } from 'framer-motion';
import { Section } from '@/components/Section';
import { Tag } from '@/components/Tag';
import { achievements } from '@/data/achievements';
import { staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';

export function Achievements() {
  return (
    <Section
      id="achievements"
      index="07"
      title="Achievements"
      lead="Transcribed from my CV. Nothing here is inferred or rounded up."
    >
      <motion.ul
        variants={staggerContainer(0.07)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="grid gap-4 sm:grid-cols-2"
      >
        {achievements.map((a) => (
          <motion.li
            key={a.title}
            variants={staggerItem}
            className="group relative overflow-hidden rounded-xl border border-hairline bg-raised p-6 transition-all duration-500 hover:-translate-y-0.5 hover:border-hairline-strong"
          >
            <div className="flex items-start justify-between gap-4">
              <Tag tone="accent">{a.kind}</Tag>
              <span className="font-mono text-[11px] tabular-nums text-tertiary">{a.year}</span>
            </div>
            <h3 className="mt-4 text-base font-medium leading-snug text-primary">{a.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">{a.detail}</p>
            <p className="mt-3 font-mono text-[11px] text-tertiary">{a.org}</p>
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[color:var(--accent)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
              aria-hidden
            />
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}
