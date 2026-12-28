import { Stage } from '@/components/Stage';
import { About } from '@/sections/About';
import { Achievements } from '@/sections/Achievements';
import { Approach } from '@/sections/Approach';
import { Capabilities } from '@/sections/Capabilities';
import { Contact } from '@/sections/Contact';
import { Experience } from '@/sections/Experience';
import { Expertise } from '@/sections/Expertise';
import { GithubActivity } from '@/sections/GithubActivity';
import { Hero } from '@/sections/Hero';
import { Projects } from '@/sections/Projects';

export function HomePage() {
  return (
    <main id="main" tabIndex={-1} className="relative">
      <Stage>
        <Hero />
        <Capabilities />
      </Stage>
      <Projects />
      <About />
      <Experience />
      <Expertise />
      <Approach />
      <GithubActivity />
      <Achievements />
      <Contact />
    </main>
  );
}
