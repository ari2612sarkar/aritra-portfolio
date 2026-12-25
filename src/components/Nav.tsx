import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { cx, scrollToSection } from '@/lib/utils';
import type { Theme } from '@/hooks/useTheme';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'approach', label: 'Approach' },
  { id: 'github', label: 'GitHub' },
  { id: 'contact', label: 'Contact' },
] as const;

const IDS = SECTIONS.map((s) => s.id);

export function Nav({
  theme,
  onToggleTheme,
  onNavigate,
  spy = true,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  onNavigate?: (id: string) => void;
  /** Highlight the section in view. Off on routed pages, which are not sections. */
  spy?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const spied = useScrollSpy(IDS);
  const active = spy ? spied : '';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll while the mobile sheet is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Close the sheet on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    if (onNavigate) onNavigate(id);
    else scrollToSection(id);
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[color:var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-[color:var(--surface)]"
      >
        Skip to content
      </a>

      <header
        className={cx(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          scrolled ? 'glass border-b border-hairline py-3' : 'py-5',
        )}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8"
        >
          <button
            type="button"
            onClick={() => go('hero')}
            className="group flex items-baseline gap-2 font-mono text-sm tracking-tight text-primary"
            aria-label="Aritra Sarkar — back to top"
          >
            <span className="text-accent">/</span>
            <span className="font-medium">aritra</span>
            <span className="hidden text-tertiary sm:inline">sarkar</span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={active === s.id ? 'true' : undefined}
                  className={cx(
                    'relative rounded-full px-3.5 py-1.5 font-mono text-xs tracking-wide transition-colors duration-300',
                    active === s.id ? 'text-primary' : 'text-tertiary hover:text-secondary',
                  )}
                >
                  {active === s.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full border border-hairline-strong bg-[color:var(--accent-soft)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{s.label}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-secondary transition-all duration-300 hover:border-[color:var(--accent)] hover:text-accent"
            >
              {theme === 'dark' ? <Sun size={15} aria-hidden /> : <Moon size={15} aria-hidden />}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-secondary transition-colors hover:text-primary lg:hidden"
            >
              {open ? <X size={16} aria-hidden /> : <Menu size={16} aria-hidden />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-[color:var(--surface)]/92 backdrop-blur-xl"
              onClick={() => setOpen(false)}
            />
            <motion.ul
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-full flex-col justify-center gap-1 px-8"
            >
              {SECTIONS.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 + i * 0.045, duration: 0.4 }}
                >
                  <button
                    type="button"
                    onClick={() => go(s.id)}
                    className="flex w-full items-baseline gap-4 border-b border-hairline py-4 text-left"
                  >
                    <span className="eyebrow tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    <span className="display text-3xl text-primary">{s.label}</span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
