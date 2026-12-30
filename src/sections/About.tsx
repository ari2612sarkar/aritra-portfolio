import { GraduationCap, MapPin } from 'lucide-react';
import { Ignite } from '@/components/Ignite';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { education } from '@/data/experience';
import { philosophy, profile } from '@/data/profile';

export function About() {
  return (
    <Section
      id="about"
      index="02"
      form="seam"
      title="About"
    >
      <Ignite
        text="I build systems where the interesting part is what happens when something goes wrong."
        className="display mb-20 max-w-[19ch] text-[clamp(1.875rem,1.2rem+3vw,3.75rem)] leading-[1.08] text-balance text-primary sm:mb-28"
      />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-20">
        <div className="max-w-measure-wide space-y-6 text-prose text-secondary">
          <Reveal as="p">
            I&apos;m a final-year {education.branch} student at{' '}
            <span className="text-primary">{profile.institutionFull}</span>, and I work across
            generative AI, backend engineering and data systems. Most of what I build sits at the
            seam between a language model and a system that has to be correct: document
            intelligence, retrieval, agentic workflows, job orchestration.
          </Reveal>
          <Reveal as="p">
            That seam is where the real engineering is. A model that extracts a requirement from a
            200-page tender is useful; a model that occasionally invents one and presents it
            identically is dangerous. So the pattern I keep arriving at is to let the model read and
            let code decide, with grounding checks, typed schemas and a deterministic rule engine
            between the generation and the answer.
          </Reveal>
          <Reveal as="p">
            The same instinct shows up in backend work. At{' '}
            <span className="text-primary">Headline</span> I work on backend and data-platform
            engineering, where the question is rarely whether a job runs but what happens when it
            fails halfway: whether it can be retried safely, and whether the data still adds up
            afterwards.
          </Reveal>
          <Reveal as="p">
            Before that I built resume-parsing and evaluation systems at Prometheus Consulting,
            a ranking platform for Indian electrical engineering departments at IIT Kharagpur,
            drone-mission backends with offline-verifiable authorisation at PathX, and
            document-processing pipelines at RMgX. Across all of it I care most about one thing:
            that a number in a README can be traced back to the run that produced it.
          </Reveal>
        </div>

        <Reveal by="unroll" className="h-fit border-y border-hairline-strong py-7">
          <div className="flex items-start gap-3.5">
            <GraduationCap size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <div>
              <p className="text-body font-medium text-primary">{education.institute}</p>
              <p className="mt-2 text-small text-secondary">{education.degree}</p>
              <p className="text-small text-secondary">{education.branch}</p>
              <p className="mt-3 font-mono text-meta text-tertiary">{education.expected}</p>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3.5 border-t border-hairline pt-5">
            <MapPin size={20} className="shrink-0 text-accent" aria-hidden />
            <p className="text-small text-secondary">{profile.location}</p>
          </div>
        </Reveal>
      </div>

      <h3 className="mt-20 text-h3 font-medium text-primary sm:mt-24">How I work</h3>
      <ul className="mt-8 grid gap-x-14 gap-y-10 md:grid-cols-2">
        {philosophy.map((p, i) => (
          <Reveal as="li" by="unroll" key={p.title} delay={(i % 2) * 0.1} className="border-t border-hairline-strong pt-5">
            <h4 className="text-h4 font-medium text-primary">{p.title}</h4>
            <p className="mt-3 text-body text-secondary">{p.body}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
