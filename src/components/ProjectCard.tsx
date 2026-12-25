import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { GithubIcon } from '@/components/BrandIcons';
import { Tag } from '@/components/Tag';
import type { Project } from '@/data/projects';
import { staggerItem } from '@/lib/motion';

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const topMetrics = project.metrics.slice(0, 3);

  return (
    <motion.article
      variants={staggerItem}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-hairline bg-raised transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-hairline-strong hover:shadow-depth"
    >
      {/* Hover sheen */}
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(60% 50% at 50% 0%, var(--glow), transparent 70%)' }}
        aria-hidden
      />

      <div className="relative flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="eyebrow tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              <span className="h-px w-5 bg-[color:var(--hairline-strong)]" aria-hidden />
              <span className="font-mono text-[10px] uppercase tracking-wider text-tertiary">
                {project.status}
              </span>
            </div>
            <h3 className="mt-3 text-2xl font-medium tracking-tight text-primary transition-colors duration-300 group-hover:text-accent">
              {project.name}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-tertiary">{project.category}</p>
          </div>
          <ArrowUpRight
            size={18}
            className="mt-1 shrink-0 text-tertiary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
            aria-hidden
          />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-secondary">{project.tagline}</p>

        {/* Metric strip */}
        <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-hairline bg-[color:var(--hairline)]">
          {topMetrics.map((m) => (
            <div key={m.label} className="bg-[color:var(--surface)] px-3 py-3">
              <dt className="font-mono text-[9.5px] uppercase leading-tight tracking-wider text-tertiary">
                {m.label}
              </dt>
              <dd className="mt-1.5 font-mono text-sm font-medium text-accent">{m.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 6).map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
          {project.stack.length > 6 && <Tag>+{project.stack.length - 6}</Tag>}
        </div>

        <div className="mt-auto flex items-center gap-4 pt-6">
          <Link
            to={`/projects/${project.slug}`}
            className="font-mono text-xs text-primary underline decoration-[color:var(--hairline-strong)] underline-offset-4 transition-colors hover:text-accent hover:decoration-[color:var(--accent)]"
          >
            Read case study
          </Link>
          <span className="h-3 w-px bg-[color:var(--hairline-strong)]" aria-hidden />
          <a
            href={project.repo}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-1.5 font-mono text-xs text-tertiary transition-colors hover:text-accent"
            aria-label={`${project.name} source on GitHub`}
          >
            <GithubIcon size={13} />
            Source
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-1.5 font-mono text-xs text-tertiary transition-colors hover:text-accent"
              aria-label={`${project.name} live app`}
            >
              <ExternalLink size={13} aria-hidden />
              Live
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
