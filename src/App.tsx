import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AmbientLight } from '@/components/AmbientLight';
import { Footer } from '@/components/Footer';
import { Nav } from '@/components/Nav';
import { useRouteScroll } from '@/hooks/useRouteScroll';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { useTheme } from '@/hooks/useTheme';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProjectPage } from '@/pages/ProjectPage';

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
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const section = useScrollSpy(HOME_SECTIONS, pathname);
  // '' covers the moment before the observer first reports.
  const onStage = pathname === '/' && ['', 'hero', 'capabilities'].includes(section);
  useRouteScroll();

  return (
    // `m` components load only the animation features used here, about half the
    // size of the full `motion` bundle. reducedMotion="user" makes Motion drop
    // transforms for visitors who ask for it; index.css covers CSS motion.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AmbientLight section={section} />
        <Nav theme={theme} onToggleTheme={toggle} active={section} onStage={onStage} />
        <Routes>
          {routes.map((r) => (
            <Route key={r.path} {...r} />
          ))}
        </Routes>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
