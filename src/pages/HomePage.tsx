import { useState } from 'react';
import { Backdrop } from '@/components/Backdrop';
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
import { Thesis } from '@/sections/Thesis';

export function HomePage() {
  // While the field runs, the capability cards are windows onto it. Without it they hold stills.
  const [fieldLive, setFieldLive] = useState(false);
  return (
    <main id="main" tabIndex={-1} className="relative">
      <Backdrop onLive={setFieldLive} />
      <Hero />
      <Capabilities live={fieldLive} />
      <Projects />
      <About />
      <Experience />
      <Thesis />
      <Expertise />
      <Approach />
      <GithubActivity />
      <Achievements />
      <Contact />
    </main>
  );
}
