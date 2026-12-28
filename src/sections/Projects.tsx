import { Link } from 'react-router-dom';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { projects } from '@/data/projects';
import { cx } from '@/lib/utils';

export function Projects() {
  return (
    <Section
      id="projects"
      index="03"
      title="Selected Projects"
      lead="Each has a full technical case study: the architecture, the decisions, the measured results, and what the repository does not demonstrate."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={p.lead ? 0 : (i % 2) * 0.09} className={cx(p.lead && 'lg:col-span-2')}>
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
