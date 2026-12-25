import { motion } from 'framer-motion';
import { Section } from '@/components/Section';
import { approach } from '@/data/expertise';
import { staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';

export function Approach() {
  return (
    <Section
      id="approach"
      index="05"
      title="Engineering Approach"
      lead="Four positions I keep returning to, each one taken from something that broke."
    >
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="space-y-px overflow-hidden rounded-2xl border border-hairline bg-[color:var(--hairline)]"
      >
        {approach.map((a, i) => (
          <motion.article
            key={a.id}
            variants={staggerItem}
            className="group grid gap-5 bg-[color:var(--surface)] p-7 transition-colors duration-500 hover:bg-[color:var(--surface-raised)] sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-9"
          >
            <div className="flex items-baseline gap-4 sm:w-44 sm:flex-col sm:items-start sm:gap-2">
              <span className="eyebrow tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="text-sm font-medium text-primary">{a.title}</h3>
            </div>
            <div>
              <p className="serif-accent text-xl leading-snug text-primary sm:text-2xl">
                {a.principle}
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-secondary">{a.body}</p>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </Section>
  );
}
