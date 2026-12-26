import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Section } from '@/components/Section';
import { ProjectCard } from '@/components/ProjectCard';
import { featuredProjects, projects } from '@/data/projects';
import { staggerContainer, viewportOnce } from '@/lib/motion';

export function Projects() {
  const other = projects.filter((p) => !p.featured);

  return (
    <Section
      id="projects"
      index="03"
      title="Selected Projects"
      lead="Each has a full technical case study: the architecture, the decisions, the measured results, and what the repository does not demonstrate."
    >
      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="grid gap-5 lg:grid-cols-2"
      >
        {featuredProjects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </motion.div>

      {other.length > 0 && (
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-5 grid gap-5 lg:grid-cols-2"
        >
          {other.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={featuredProjects.length + i} />
          ))}
        </motion.div>
      )}

      <motion.p
        variants={staggerContainer()}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="mt-10 text-sm text-tertiary"
      >
        More work, in payments analytics, manuscript computer vision, trading research and waste
        operations, is listed{' '}
        <Link to="/#github" className="text-secondary underline decoration-[color:var(--hairline-strong)] underline-offset-4 transition-colors hover:text-accent">
          in the repository highlights
          <ArrowRight size={12} className="ml-1 inline" aria-hidden />
        </Link>
        .
      </motion.p>
    </Section>
  );
}
