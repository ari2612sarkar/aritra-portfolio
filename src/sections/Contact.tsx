import * as m from 'framer-motion/m';
import { Download, Mail } from 'lucide-react';
import { ArrowOut } from '@/components/ArrowOut';
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons';
import { ButtonLink } from '@/components/Button';
import { CopyButton } from '@/components/CopyButton';
import { Edge } from '@/components/Edge';
import { Reveal } from '@/components/Reveal';
import { SectionHeader } from '@/components/Section';
import { SplitText } from '@/components/SplitText';
import { profile } from '@/data/profile';
import { easeOutExpo, viewportOnce } from '@/lib/motion';
import { asset } from '@/lib/utils';

/** The address as it would be typed. */
const typed = (url: string) => url.replace(/^https:\/\/(www\.)?/, '');

const profiles = [
  { label: 'GitHub', value: typed(profile.github), href: profile.github, Icon: GithubIcon },
  { label: 'LinkedIn', value: typed(profile.linkedin), href: profile.linkedin, Icon: LinkedinIcon },
];

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-8 pt-24 sm:pt-32">
      <div className="container-page">
        <SectionHeader
          index="08"
          form="slash"
          lead="Open to engineering roles and collaborations across AI systems, backend infrastructure and data platforms. The fastest way to reach me is email."
        >
          <span className="block">
            <SplitText text="Let’s build something" />
          </span>
          <SplitText text="that holds up." delay={0.12} wordClassName="serif-accent accent-ink" />
        </SectionHeader>

        {/* The address is plain text, so it can be selected as well as clicked or copied. */}
        <Reveal className="flex flex-col gap-6 border-y border-hairline-strong py-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="font-mono text-[clamp(1.0625rem,0.7rem+1.7vw,1.875rem)] tracking-tight break-all text-primary select-all">
            {profile.email}
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <ButtonLink href={`mailto:${profile.email}`}>
              <Mail size={16} aria-hidden />
              Email me
            </ButtonLink>
            <CopyButton text={profile.email} label="Copy email address" className="min-h-11" />
          </div>
        </Reveal>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {profiles.map(({ label, value, href, Icon }, i) => (
            <Reveal key={label} delay={i * 0.07}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                className="lift flex h-full flex-col justify-between gap-10 p-6"
              >
                <Edge />
                <span className="flex items-center justify-between text-secondary">
                  <Icon size={22} />
                  <ArrowOut size={18} />
                </span>
                <span>
                  <span className="block text-h4 font-medium text-primary">{label}</span>
                  <span className="mt-1 block text-small break-words text-tertiary">{value}</span>
                </span>
              </a>
            </Reveal>
          ))}
          <Reveal delay={0.14}>
            <a
              id="resume"
              href={asset(profile.resumePath)}
              download=""
              className="lift group flex h-full flex-col justify-between gap-10 p-6"
            >
              <Edge />
              <span className="flex items-center justify-between text-accent">
                <Download size={22} className="transition-transform duration-300 group-hover:translate-y-1" aria-hidden />
                <span className="font-mono text-meta">PDF</span>
              </span>
              <span>
                <span className="block text-h4 font-medium text-primary">Download resume</span>
                <span className="mt-1 block text-small text-tertiary">Education, roles and projects</span>
              </span>
            </a>
          </Reveal>
        </div>

        {/* The thread that ran down the page comes to rest. */}
        <div className="relative mx-auto mt-20 h-24 w-px" aria-hidden>
          <m.span
            className="absolute inset-0 origin-top bg-linear-to-b from-transparent to-accent"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 1.1, ease: easeOutExpo }}
          />
          <m.span
            className="absolute -bottom-1 -left-[3px] h-[7px] w-[7px] rounded-full bg-accent"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: easeOutExpo, delay: 0.7 }}
          />
        </div>
      </div>
    </section>
  );
}
