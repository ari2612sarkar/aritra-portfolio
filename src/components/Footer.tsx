import { profile } from '@/data/profile';
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons';
import { scrollToSection } from '@/lib/utils';

export function Footer() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="font-mono text-sm text-primary transition-colors hover:text-accent"
          >
            <span className="text-accent">/</span> {profile.name.toLowerCase().replace(' ', '')}
          </button>
          <p className="mt-1.5 font-mono text-[11px] text-tertiary">
            {profile.role} · {profile.institution}
          </p>
        </div>

        <div className="flex items-center gap-5">
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub"
            className="text-tertiary transition-colors hover:text-accent"
          >
            <GithubIcon size={15} />
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="LinkedIn"
            className="text-tertiary transition-colors hover:text-accent"
          >
            <LinkedinIcon size={15} />
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="font-mono text-[11px] text-tertiary transition-colors hover:text-accent"
          >
            {profile.email}
          </a>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-5 pb-8 sm:px-8">
        <p className="font-mono text-[10px] leading-relaxed text-tertiary">
          Built with React, Vite, TypeScript, Tailwind CSS and Motion. Every metric on this site was
          read from the repository or CV it describes.
        </p>
      </div>
    </footer>
  );
}
