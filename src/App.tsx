import { lazy, Suspense, useEffect } from 'react';
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AmbientLight } from '@/components/AmbientLight';
import { Cursor } from '@/components/Cursor';
import { Footer } from '@/components/Footer';
import { Nav } from '@/components/Nav';
import { useRouteScroll } from '@/hooks/useRouteScroll';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { HomePage } from '@/pages/HomePage';
import { loadNotFoundPage, loadProjectPage } from '@/pages/lazy';

const ProjectPage = lazy(loadProjectPage);
const NotFoundPage = lazy(loadNotFoundPage);

/** Every home section in page order. Nav marks the ones it lists; the light follows them all. */
const HOME_SECTIONS = [
  'hero',
  'capabilities',
  'projects',
  'about',
  'experience',
  'expertise',
  'approach',
  'github',
  'achievements',
  'contact',
];

// Elements are created once: a section change re-renders the shell, not the pages.
const routes = [
  { path: '/', element: <HomePage /> },
  { path: '/projects/:slug', element: <ProjectPage /> },
  { path: '*', element: <NotFoundPage /> },
];

export default function App() {
  const { pathname } = useLocation();
  const section = useScrollSpy(HOME_SECTIONS, pathname);
  // '' covers the moment before the observer first reports.
  const onStage = pathname === '/' && ['', 'hero', 'capabilities'].includes(section);
  useRouteScroll();

  // Fetched once the page has settled, so opening a case study never waits for its code.
  useEffect(() => {
    const timer = window.setTimeout(() => void loadProjectPage().catch(() => undefined), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    // `m` components load only the animation features used here, about half the
    // size of the full `motion` bundle. reducedMotion="user" makes Motion drop
    // transforms for visitors who ask for it; index.css covers CSS motion.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AmbientLight section={section} />
        <Cursor />
        <Nav active={section} onStage={onStage} />
        <Suspense fallback={<main id="main" className="min-h-svh" />}>
          <Routes>
            {routes.map((r) => (
              <Route key={r.path} {...r} />
            ))}
          </Routes>
        </Suspense>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
