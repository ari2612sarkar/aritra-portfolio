import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons';
import { profile } from '@/data/profile';

const icon =
  'flex h-11 w-11 items-center justify-center rounded-full text-tertiary transition-[color,translate,scale] duration-300 hover:-translate-y-0.5 hover:text-accent active:translate-y-0 active:scale-90';

export function Footer() {
  return (
    <footer className="relative border-t border-hairline">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-small font-medium text-primary">{profile.name}</p>
          <p className="mt-1 text-meta text-tertiary">
            {profile.role} · {profile.institution}
          </p>
        </div>
        <div className="-ml-3 flex items-center gap-1 sm:ml-0">
          <a href={profile.github} target="_blank" rel="noreferrer noopener" aria-label="GitHub" className={icon}>
            <GithubIcon size={18} />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn" className={icon}>
            <LinkedinIcon size={18} />
          </a>
          <Link
            to="/"
            className="group ml-2 inline-flex min-h-11 items-center gap-2 text-small text-secondary transition-colors hover:text-accent"
          >
            Back to top
            <ArrowUp size={15} className="transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
          </Link>
        </div>
      </div>
      <div className="container-page pb-10">
        <p className="max-w-lg text-meta text-tertiary">
          Built with React, TypeScript, Vite, Tailwind CSS, GSAP, Motion, Lenis and WebGL. Project metrics
          were read from the repositories they describe.
        </p>
      </div>
    </footer>
  );
}
