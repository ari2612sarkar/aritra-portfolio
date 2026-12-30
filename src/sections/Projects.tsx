import { Link } from 'react-router-dom';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { projects } from '@/data/projects';

/** Columns out of twelve on wide screens. Projects not listed take the full row. */
const SPANS: Record<string, string> = {
  productiq: 'lg:col-span-7',
  forgegpt: 'lg:col-span-5',
  'eeg-cluster-decoder': 'lg:col-span-4',
  paypulse: 'lg:col-span-4',
  'f1-podium-predictor': 'lg:col-span-4',
};

export function Projects() {
  return (
    <Section
      id="projects"
      index="01"
      title="Selected Projects"
      lead="Each has a full technical case study: the architecture, the decisions, the measured results, and what the repository does not demonstrate."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={SPANS[p.slug] ? (i % 2) * 0.09 : 0} className={SPANS[p.slug] ?? 'lg:col-span-12'}>
            <ProjectCard project={p} index={i} />
          </Reveal>
        ))}
      </div>

      <Reveal as="p" className="mt-12 text-body text-secondary">
        More work, in manuscript computer vision, trading research and waste operations, is listed{' '}
        <Link to="/#github" className="link">
          in the repository highlights
        </Link>
        .
      </Reveal>
    </Section>
  );
}
