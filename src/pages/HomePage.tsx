import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Hero } from '@/sections/Hero';
import { About } from '@/sections/About';
import { Experience } from '@/sections/Experience';
import { Projects } from '@/sections/Projects';
import { Expertise } from '@/sections/Expertise';
import { Approach } from '@/sections/Approach';
import { GithubActivity } from '@/sections/GithubActivity';
import { Achievements } from '@/sections/Achievements';
import { Contact } from '@/sections/Contact';

export function HomePage() {
  const { hash } = useLocation();

  // Honour /#section links arriving from a project page.
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash.slice(1);
    const raf = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(raf);
  }, [hash]);

  return (
    <main id="main">
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Expertise />
      <Approach />
      <GithubActivity />
      <Achievements />
      <Contact />
    </main>
  );
}
