import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CircleCheck,
  ExternalLink,
  Lightbulb,
  Wrench,
} from 'lucide-react';
import { GithubIcon } from '@/components/BrandIcons';
import { Tag } from '@/components/Tag';
import { CountUp } from '@/components/CountUp';
import { ButtonLink } from '@/components/Button';
import { getProject, projects } from '@/data/projects';
import { pageTransition, reveal, staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';

export function ProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProject(slug) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (!project) return;
    const prev = document.title;
    document.title = `${project.name} — Case Study · Aritra Sarkar`;
    return () => {
      document.title = prev;
    };
  }, [project]);

  if (!project) {
    return (
      <main id="main" className="mx-auto flex min-h-[70svh] max-w-6xl flex-col justify-center px-5 sm:px-8">
        <span className="eyebrow">404</span>
        <h1 className="display mt-4 text-4xl text-primary sm:text-5xl">Project not found</h1>
        <p className="mt-4 text-secondary">
          No case study matches <code className="font-mono text-accent">{slug}</code>.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex w-fit items-center gap-2 font-mono text-sm text-accent underline underline-offset-4"
        >
          <ArrowLeft size={14} aria-hidden />
          Back to portfolio
        </Link>
      </main>
    );
  }

  const idx = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(idx + 1) % projects.length];

  return (
    <motion.main
      id="main"
      variants={pageTransition}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="pt-28 sm:pt-32"
    >
      {/* ---------- Header ---------- */}
      <header className="relative overflow-hidden pb-14 sm:pb-20">
        <div className="grid-texture pointer-events-none absolute inset-0 opacity-50" aria-hidden />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(90% 70% at 20% 0%, var(--glow), transparent 65%)' }}
          aria-hidden
        />
        <div className="relative mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 font-mono text-xs text-tertiary transition-colors hover:text-accent"
          >
            <ArrowLeft size={13} aria-hidden />
            All projects
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Tag tone="accent">{project.status}</Tag>
            <span className="font-mono text-[11px] text-tertiary">{project.category}</span>
            <span className="text-tertiary" aria-hidden>·</span>
            <span className="font-mono text-[11px] text-tertiary">{project.period}</span>
          </div>

          <h1 className="display mt-5 text-[clamp(2.25rem,7vw,4.5rem)] text-primary">{project.name}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-secondary sm:text-xl">
            {project.tagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink variant="secondary" href={project.repo} external>
              <GithubIcon size={15} />
              View source
              <ArrowUpRight size={14} aria-hidden />
            </ButtonLink>
            {project.liveUrl && (
              <ButtonLink variant="secondary" href={project.liveUrl} external>
                <ExternalLink size={14} aria-hidden />
                {project.liveLabel ?? 'Live app'}
              </ButtonLink>
            )}
          </div>

          <div className="mt-9 flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-5 pb-28 sm:px-8">
        {/* ---------- Metrics ---------- */}
        <motion.section
          variants={staggerContainer(0.06)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-20"
          aria-labelledby="cs-metrics"
        >
          <h2 id="cs-metrics" className="eyebrow mb-5">
            Measured results
          </h2>
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-hairline bg-[color:var(--hairline)] sm:grid-cols-2 lg:grid-cols-3">
            {project.metrics.map((m) => (
              <motion.div key={m.label} variants={staggerItem} className="bg-[color:var(--surface)] p-6">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-tertiary">{m.label}</dt>
                <dd className="mt-2.5 font-mono text-2xl font-medium tracking-tight text-accent">
                  <CountUp value={m.value} />
                </dd>
                {m.note && <p className="mt-2 text-xs leading-relaxed text-tertiary">{m.note}</p>}
              </motion.div>
            ))}
          </dl>
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-tertiary">
            <CircleCheck size={13} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <span>
              <span className="text-secondary">How these were verified:</span> {project.metricsVerified}
            </span>
          </p>
        </motion.section>

        {/* ---------- Problem / Why ---------- */}
        <motion.section
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-20 grid gap-10 lg:grid-cols-2"
          aria-labelledby="cs-problem"
        >
          <div>
            <h2 id="cs-problem" className="eyebrow mb-4">
              The problem
            </h2>
            <p className="text-base leading-relaxed text-secondary">{project.problem}</p>
          </div>
          <div>
            <h2 className="eyebrow mb-4">Why it matters</h2>
            <p className="text-base leading-relaxed text-secondary">{project.why}</p>
          </div>
        </motion.section>

        {/* ---------- Architecture ---------- */}
        <motion.section
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-20"
          aria-labelledby="cs-arch"
        >
          <h2 id="cs-arch" className="eyebrow mb-4">
            System architecture
          </h2>
          <p className="mb-5 max-w-2xl text-sm leading-relaxed text-secondary">
            {project.architecture.caption}
          </p>
          <div className="overflow-hidden rounded-2xl border border-hairline bg-raised">
            <div className="flex items-center gap-1.5 border-b border-hairline px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-[color:var(--hairline-strong)]" aria-hidden />
              <span className="h-2 w-2 rounded-full bg-[color:var(--hairline-strong)]" aria-hidden />
              <span className="h-2 w-2 rounded-full bg-[color:var(--hairline-strong)]" aria-hidden />
              <span className="ml-2 font-mono text-[10px] text-tertiary">architecture</span>
            </div>
            <pre className="diagram no-scrollbar p-5 sm:p-7">{project.architecture.diagram}</pre>
          </div>
        </motion.section>

        {/* ---------- What I built ---------- */}
        <motion.section
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-20"
          aria-labelledby="cs-built"
        >
          <h2 id="cs-built" className="eyebrow mb-5">
            What I built
          </h2>
          <ul className="space-y-5">
            {project.built.map((b, i) => (
              <motion.li key={i} variants={staggerItem} className="flex gap-4">
                <span className="mt-0.5 font-mono text-xs tabular-nums text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="flex-1 text-base leading-relaxed text-secondary">{b}</p>
              </motion.li>
            ))}
          </ul>
        </motion.section>

        {/* ---------- Decisions ---------- */}
        <motion.section
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-20"
          aria-labelledby="cs-decisions"
        >
          <h2 id="cs-decisions" className="eyebrow mb-5">
            Implementation decisions
          </h2>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-hairline bg-[color:var(--hairline)]">
            {project.decisions.map((d) => (
              <motion.article key={d.title} variants={staggerItem} className="bg-[color:var(--surface)] p-7">
                <h3 className="flex items-start gap-3 text-base font-medium leading-snug text-primary">
                  <Lightbulb size={15} className="mt-1 shrink-0 text-accent" aria-hidden />
                  {d.title}
                </h3>
                <p className="mt-3 pl-[27px] text-sm leading-relaxed text-secondary">{d.body}</p>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* ---------- Challenges ---------- */}
        <motion.section
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-20"
          aria-labelledby="cs-challenges"
        >
          <h2 id="cs-challenges" className="eyebrow mb-5">
            Engineering challenges
          </h2>
          <div className="space-y-4">
            {project.challenges.map((c, i) => (
              <motion.article
                key={i}
                variants={staggerItem}
                className="overflow-hidden rounded-xl border border-hairline"
              >
                <div className="bg-[color:var(--surface-raised)] p-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[color:var(--color-ember-400)]" aria-hidden />
                    <p className="text-sm leading-relaxed text-primary">{c.challenge}</p>
                  </div>
                </div>
                <div className="border-t border-hairline bg-[color:var(--surface)] p-6">
                  <div className="flex items-start gap-3">
                    <Wrench size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                    <p className="text-sm leading-relaxed text-secondary">{c.resolution}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* ---------- Limitations + Next ---------- */}
        <motion.section
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid gap-10 lg:grid-cols-2"
          aria-labelledby="cs-scope"
        >
          <div className="rounded-2xl border border-hairline bg-raised p-7">
            <h2 id="cs-scope" className="eyebrow mb-4">
              Scope &amp; limitations
            </h2>
            <ul className="space-y-3.5">
              {project.limitations.map((l, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-secondary">
                  <span className="mt-[9px] h-px w-3 shrink-0 bg-[color:var(--hairline-strong)]" aria-hidden />
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-hairline bg-raised p-7">
            <h2 className="eyebrow mb-4">What I&apos;d do next</h2>
            <ul className="space-y-3.5">
              {project.next.map((n, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-secondary">
                  <ArrowRight size={13} className="mt-1 shrink-0 text-accent" aria-hidden />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.section>

        {/* ---------- Next project ---------- */}
        <motion.nav
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-20 border-t border-hairline pt-10"
          aria-label="Next case study"
        >
          <Link to={`/projects/${next.slug}`} className="group flex items-end justify-between gap-6">
            <div>
              <span className="eyebrow">Next case study</span>
              <p className="display mt-3 text-3xl text-primary transition-colors group-hover:text-accent sm:text-4xl">
                {next.name}
              </p>
            </div>
            <ArrowRight
              size={26}
              className="mb-1.5 shrink-0 text-tertiary transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent"
              aria-hidden
            />
          </Link>
        </motion.nav>
      </div>
    </motion.main>
  );
}
