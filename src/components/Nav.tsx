import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, useScroll, useSpring } from 'framer-motion';
import * as m from 'framer-motion/m';
import { Download, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/Button';
import { profile } from '@/data/profile';
import { easeOutExpo } from '@/lib/motion';
import { asset, cx } from '@/lib/utils';
import type { Theme } from '@/hooks/useTheme';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/** The numbers match the section headings; 07, Achievements, is reached by scrolling. */
const SECTIONS = [
  { id: 'projects', label: 'Projects', index: '01' },
  { id: 'about', label: 'About', index: '02' },
  { id: 'experience', label: 'Experience', index: '03' },
  { id: 'expertise', label: 'Expertise', index: '04' },
  { id: 'approach', label: 'Approach', index: '05' },
  { id: 'github', label: 'GitHub', index: '06' },
  { id: 'contact', label: 'Contact', index: '08' },
] as const;

const iconButton =
  'flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-secondary transition-[color,border-color,transform] duration-300 hover:border-accent hover:text-accent active:scale-90';

/** Reading progress, drawn along the header's lower edge. */
function Progress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <m.span
      aria-hidden
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
      className="absolute inset-x-0 bottom-0 h-px origin-left bg-accent"
    />
  );
}

export function Nav({
  theme,
  onToggleTheme,
  active,
  onStage,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  /** Section in view, or '' on pages without sections. */
  active: string;
  /** Over the home page's dark opening, which stays dark in either theme. */
  onStage: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [marker, setMarker] = useState<{ x: number; w: number } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Place the marker under the active link, and again once the font has loaded.
  useEffect(() => {
    const place = () => {
      const link = listRef.current?.querySelector<HTMLElement>('[aria-current]');
      setMarker(link && link.offsetWidth ? { x: link.offsetLeft, w: link.offsetWidth } : null);
    };
    place();
    let live = true;
    void document.fonts.ready.then(() => live && place());
    window.addEventListener('resize', place);
    return () => {
      live = false;
      window.removeEventListener('resize', place);
    };
  }, [active]);

  // While the sheet is open the page behind it is inert and does not scroll.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const behind = document.querySelectorAll<HTMLElement>('main, footer');
    behind.forEach((el) => (el.inert = true));
    document.body.style.overflow = 'hidden';
    sheetRef.current?.querySelector('a')?.focus();

    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      toggle?.focus();
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', close);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-small focus:text-surface"
      >
        Skip to content
      </a>
      <div ref={sentinelRef} className="absolute top-0 h-6 w-px" aria-hidden />

      <header data-theme={onStage && !open ? 'dark' : undefined} className="vt-nav fixed inset-x-0 top-0 z-50 animate-nav-in">
        <span
          aria-hidden
          className={cx(
            'absolute inset-0 border-b border-hairline bg-[color:var(--surface-overlay)] backdrop-blur-lg transition-opacity duration-500',
            solid ? 'opacity-100' : 'opacity-0',
          )}
        />
        <nav
          aria-label="Primary"
          className={cx(
            'container-page relative flex h-16 items-center justify-between gap-4 transition-transform duration-500 ease-out-expo',
            solid ? 'translate-y-0' : 'translate-y-2',
          )}
        >
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="group flex min-h-11 items-center gap-2 font-mono text-small tracking-tight text-primary"
            aria-label="Aritra Sarkar, home"
          >
            <span className="text-accent transition-transform duration-300 group-hover:-rotate-12">/</span>
            <span className="font-medium">
              aritra<span className="hidden text-tertiary sm:inline"> sarkar</span>
            </span>
          </Link>

          <ul ref={listRef} className="relative hidden items-center lg:flex">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/#${s.id}`}
                  aria-current={active === s.id ? 'location' : undefined}
                  className={cx(
                    'block px-3 py-2.5 font-mono text-meta transition-colors duration-300 active:text-accent',
                    active === s.id ? 'text-primary' : 'text-tertiary hover:text-primary',
                  )}
                >
                  {s.label}
                </Link>
              </li>
            ))}
            <span
              aria-hidden
              className="absolute bottom-0.5 left-0 h-0.5 w-[100px] origin-left rounded-full bg-accent transition-[transform,opacity] duration-500 ease-out-expo"
              style={
                marker
                  ? { transform: `translateX(${marker.x + 12}px) scaleX(${(marker.w - 24) / 100})` }
                  : { opacity: 0, transform: 'scaleX(0)' }
              }
            />
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={asset(profile.resumePath)}
              download=""
              className="hidden h-10 items-center gap-2 rounded-full border border-hairline-strong px-4 text-small font-medium text-primary transition-[color,border-color,transform] duration-300 hover:border-accent hover:text-accent active:scale-95 sm:flex"
            >
              <Download size={15} aria-hidden />
              Resume
            </a>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className={iconButton}
            >
              <AnimatePresence mode="wait" initial={false}>
                <m.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                >
                  {theme === 'dark' ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
                </m.span>
              </AnimatePresence>
            </button>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className={cx(iconButton, 'relative lg:hidden')}
            >
              {[-3.5, 3.5].map((offset) => (
                <span
                  key={offset}
                  aria-hidden
                  className="absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-400 ease-out-expo"
                  style={{ transform: open ? `rotate(${offset < 0 ? 45 : -45}deg)` : `translateY(${offset}px)` }}
                />
              ))}
            </button>
          </div>
        </nav>
        <Progress />
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            ref={sheetRef}
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-surface px-5 pt-20 pb-8 sm:px-8 lg:hidden"
          >
            <nav aria-label="Menu" className="my-auto">
              <ul>
                {SECTIONS.map((s, i) => (
                  <m.li
                    key={s.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 + i * 0.035, duration: 0.45, ease: easeOutExpo }}
                    className="border-b border-hairline"
                  >
                    <Link
                      to={`/#${s.id}`}
                      onClick={() => setOpen(false)}
                      aria-current={active === s.id ? 'location' : undefined}
                      className={cx(
                        'flex items-baseline gap-5 py-3.5 transition-colors active:text-accent',
                        active === s.id ? 'text-accent' : 'text-primary',
                      )}
                    >
                      <span className="eyebrow tabular-nums">{s.index}</span>
                      <span className="display text-[1.75rem]">{s.label}</span>
                    </Link>
                  </m.li>
                ))}
              </ul>
            </nav>
            <ButtonLink href={asset(profile.resumePath)} download className="mt-8 w-full">
              <Download size={16} aria-hidden />
              Download resume
            </ButtonLink>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
