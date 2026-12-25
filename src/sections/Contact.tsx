import { motion } from 'framer-motion';
import { ArrowUpRight, Download, FileText, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons';
import { ButtonLink } from '@/components/Button';
import { profile } from '@/data/profile';
import { reveal, staggerContainer, staggerItem, viewportOnce } from '@/lib/motion';
import { asset } from '@/lib/utils';

const channels = [
  {
    id: 'email',
    label: 'Email',
    value: profile.email,
    href: `mailto:${profile.email}`,
    Icon: Mail,
  },
  {
    id: 'github',
    label: 'GitHub',
    value: profile.githubHandle,
    href: profile.github,
    external: true,
    Icon: GithubIcon,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'aritra-sarkar',
    href: profile.linkedin,
    external: true,
    Icon: LinkedinIcon,
  },
] as const;

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <div className="grid-texture-fine pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(70% 60% at 50% 100%, var(--glow), transparent 70%)' }}
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        {/* Resume block */}
        <motion.div
          id="resume"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-20 scroll-mt-24 rounded-2xl border border-hairline bg-raised p-7 sm:p-9"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-hairline text-accent">
                <FileText size={18} aria-hidden />
              </span>
              <div>
                <span className="eyebrow">08 — Resume</span>
                <h2 className="mt-2 text-xl font-medium text-primary">Full CV, as a PDF</h2>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-secondary">
                  Education, all four roles, project summaries, technical skills and achievements.
                </p>
              </div>
            </div>
            <ButtonLink href={asset(profile.resumePath)} download className="shrink-0">
              <Download size={15} aria-hidden />
              Download Resume
            </ButtonLink>
          </div>
        </motion.div>

        {/* Contact */}
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={viewportOnce}>
          <div className="flex items-baseline gap-4">
            <span className="eyebrow tabular-nums">09</span>
            <div className="rule flex-1" aria-hidden />
          </div>
          <h2 className="display mt-5 text-4xl text-primary sm:text-5xl lg:text-6xl">
            Let&apos;s build something
            <br />
            <span className="serif-accent text-accent">that holds up.</span>
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-secondary">
            Open to engineering roles and collaborations across AI systems, backend infrastructure
            and data platforms. The fastest way to reach me is email.
          </p>
        </motion.div>

        <motion.ul
          variants={staggerContainer(0.09)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-hairline bg-[color:var(--hairline)] sm:grid-cols-3"
        >
          {channels.map(({ id, label, value, href, Icon, ...rest }) => (
            <motion.li key={id} variants={staggerItem}>
              <a
                href={href}
                {...('external' in rest && rest.external
                  ? { target: '_blank', rel: 'noreferrer noopener' }
                  : {})}
                className="group flex h-full flex-col justify-between gap-6 bg-[color:var(--surface)] p-7 transition-colors duration-400 hover:bg-[color:var(--surface-raised)]"
              >
                <div className="flex items-start justify-between">
                  <span className="text-tertiary transition-colors duration-300 group-hover:text-accent">
                    <Icon size={18} />
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="text-tertiary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden
                  />
                </div>
                <div>
                  <span className="eyebrow">{label}</span>
                  <p className="mt-1.5 break-all font-mono text-sm text-primary transition-colors group-hover:text-accent">
                    {value}
                  </p>
                </div>
              </a>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
