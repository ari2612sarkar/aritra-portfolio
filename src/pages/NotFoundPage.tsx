import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { buttonClass } from '@/components/Button';
import { InferenceField } from '@/components/InferenceField';
import { projects } from '@/data/projects';
import { pageTransition } from '@/lib/motion';

/** Shown for any unknown route, including a case study slug that does not exist. */
export function NotFoundPage() {
  const { pathname } = useLocation();

  // Render answers every path with index.html and a 200, so crawlers need the
  // robots tag to know this is not a page worth indexing.
  useEffect(() => {
    window.scrollTo(0, 0);
    const prev = document.title;
    document.title = 'Page not found · Aritra Sarkar';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    return () => {
      document.title = prev;
      robots.remove();
    };
  }, []);

  return (
    <motion.main
      id="main"
      variants={pageTransition}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-28"
    >
      <div className="grid-texture pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="absolute inset-y-0 left-0 right-0 opacity-30 lg:left-[46%] lg:opacity-75" aria-hidden>
        <InferenceField className="h-full w-full" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'linear-gradient(to right, var(--surface) 0%, transparent 50%)' }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="font-mono text-sm text-accent">404</p>
        <h1 className="display mt-4 max-w-2xl text-[clamp(2.5rem,7vw,4.75rem)] text-primary">
          This page <span className="serif-accent text-accent">doesn&rsquo;t exist.</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
          There is nothing at{' '}
          <code className="break-all font-mono text-[0.9em] text-primary">{pathname}</code>. The link may be
          old, or the address may have a typo.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/" className={buttonClass('primary')}>
            <ArrowLeft size={15} aria-hidden />
            Back to home
          </Link>
          <Link to="/#contact" className={buttonClass('secondary')}>
            Contact me
          </Link>
        </div>

        <nav className="mt-14 max-w-xl" aria-label="Case studies">
          <h2 className="text-sm font-medium text-primary">Looking for a project?</h2>
          <ul className="mt-3 border-t border-hairline">
            {projects.map((p) => (
              <li key={p.slug} className="border-b border-hairline">
                <Link
                  to={`/projects/${p.slug}`}
                  className="group flex items-center justify-between gap-4 py-3 text-sm text-secondary transition-colors hover:text-accent"
                >
                  {p.name}
                  <ArrowRight
                    size={14}
                    className="shrink-0 text-tertiary transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </motion.main>
  );
}
