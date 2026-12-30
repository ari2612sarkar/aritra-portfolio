import { Link } from 'react-router-dom';
import { ProjectSpread } from '@/components/ProjectSpread';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { projects } from '@/data/projects';
import { ResearchProjects } from '@/sections/ResearchProjects';

export function Projects() {
  return (
    <Section
      id="projects"
      index="01"
      form="clusters"
      title="Selected Projects"
      lead="Each has a full technical case study: the architecture, the decisions, the measured results, and what the repository does not demonstrate."
    >
      <div className="space-y-28 sm:space-y-40">
        {projects.map((p, i) => (
          <ProjectSpread key={p.slug} project={p} index={i} />
        ))}
      </div>

      <Reveal as="p" className="mt-24 text-body text-secondary">
        More work, in manuscript computer vision, trading research and waste operations, is listed{' '}
        <Link to="/#github" className="link">
          in the repository highlights
        </Link>
        .
      </Reveal>

      <ResearchProjects />
    </Section>
  );
}
