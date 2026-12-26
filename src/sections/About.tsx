import { motion } from 'framer-motion';
import { GraduationCap, MapPin } from 'lucide-react';
import { Section } from '@/components/Section';
import { education } from '@/data/experience';
import { philosophy, profile } from '@/data/profile';
import { staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';

export function About() {
  return (
    <Section
      id="about"
      index="01"
      title="About"
      lead="I build systems where the interesting part is what happens when something goes wrong."
    >
      <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
        {/* Narrative */}
        <div className="space-y-6 text-base leading-relaxed text-secondary sm:text-[17px]">
          <p>
            I&apos;m a final-year {education.branch} student at{' '}
            <span className="text-primary">{profile.institutionFull}</span>, and I work across
            generative AI, backend engineering and data systems. Most of what I build sits at the
            seam between a language model and a system that has to be correct: document
            intelligence, retrieval, agentic workflows, job orchestration.
          </p>
          <p>
            That seam is where the real engineering is. A model that extracts a requirement from a
            200-page tender is useful; a model that occasionally invents one and presents it
            identically is dangerous. So the pattern I keep arriving at is to let the model read and
            let code decide, with grounding checks, typed schemas and a deterministic rule engine
            between the generation and the answer.
          </p>
          <p>
            The same instinct shows up in backend work. At{' '}
            <span className="text-primary">Headline</span> I work on background job orchestration
            where the question is not whether a job runs but what happens when a worker dies holding
            it: atomic claiming so two workers cannot take the same job, leases and heartbeats to
            reclaim it, idempotent ingestion so the retry converges instead of double-counting.
          </p>
          <p>
            Before that I built resume-parsing and evaluation systems at Prometheus Consulting,
            a ranking platform for Indian electrical engineering departments at IIT Kharagpur,
            drone-mission backends with offline-verifiable authorisation at PathX, and
            document-processing pipelines at RMgX. Across all of it I care most about one thing:
            that a number in a README can be traced back to the run that produced it.
          </p>
        </div>

        {/* Facts + philosophy */}
        <div className="space-y-10">
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="space-y-4"
          >
            <motion.div
              variants={staggerItem}
              className="rounded-xl border border-hairline bg-raised p-5"
            >
              <div className="flex items-start gap-3">
                <GraduationCap size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-sm font-medium text-primary">{education.institute}</p>
                  <p className="mt-1 text-sm text-secondary">{education.degree}</p>
                  <p className="mt-0.5 text-sm text-tertiary">{education.branch}</p>
                  <p className="mt-2 font-mono text-[11px] text-tertiary">{education.expected}</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              variants={staggerItem}
              className="flex items-center gap-3 rounded-xl border border-hairline bg-raised p-5"
            >
              <MapPin size={17} className="shrink-0 text-accent" aria-hidden />
              <p className="text-sm text-secondary">{profile.location}</p>
            </motion.div>
          </motion.div>

          <div>
            <h3 className="eyebrow mb-5">How I work</h3>
            <motion.ul
              variants={staggerContainer(0.09)}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              className="space-y-6"
            >
              {philosophy.map((p) => (
                <motion.li key={p.title} variants={staggerItem} className="border-l-2 border-hairline-strong pl-5">
                  <h4 className="text-sm font-medium text-primary">{p.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">{p.body}</p>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
