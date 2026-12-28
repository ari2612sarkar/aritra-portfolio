import { About } from '@/sections/About';
import { Achievements } from '@/sections/Achievements';
import { Approach } from '@/sections/Approach';
import { Contact } from '@/sections/Contact';
import { Experience } from '@/sections/Experience';
import { Expertise } from '@/sections/Expertise';
import { GithubActivity } from '@/sections/GithubActivity';
import { Hero } from '@/sections/Hero';
import { Projects } from '@/sections/Projects';

export function HomePage() {
  return (
    <main id="main" tabIndex={-1} className="relative">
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
