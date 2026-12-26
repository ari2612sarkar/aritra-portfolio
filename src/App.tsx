import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Nav } from '@/components/Nav';
import { ScrollProgress } from '@/components/ScrollProgress';
import { Footer } from '@/components/Footer';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProjectPage } from '@/pages/ProjectPage';
import { useTheme } from '@/hooks/useTheme';
import { scrollToSection } from '@/lib/utils';

export default function App() {
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const onHome = location.pathname === '/';

  /** From a project page, a nav click routes home to the anchor instead of scrolling. */
  const handleNavigate = (id: string) => {
    if (onHome) scrollToSection(id);
    else navigate(id === 'hero' ? '/' : `/#${id}`);
  };

  return (
    // reducedMotion="user" makes Motion drop transform and layout animations
    // for visitors who ask for reduced motion, keeping only opacity. The CSS
    // override in index.css cannot reach JS-driven inline styles, so this is
    // what actually enforces the preference across the app.
    <MotionConfig reducedMotion="user">
    <div className="relative min-h-screen bg-surface">
      <ScrollProgress />
      <Nav theme={theme} onToggleTheme={toggle} onNavigate={handleNavigate} spy={onHome} />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </div>
    </MotionConfig>
  );
}
