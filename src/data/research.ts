/**
 * Research and academic projects, shown after the software projects.
 *
 * An entry stays off the site until it has both a title and a summary, so nothing unfinished is
 * ever published. Everything else is optional and appears once it is filled in. Fill in only what
 * is true and may be public.
 */
import type { ProjectMedia } from '@/data/projects';

export type ResearchProject = {
  id: string;
  /** What kind of project it is, e.g. the name of the course requirement. */
  programme: string;
  supervisor: string;
  department: string;
  institution: string;
  period?: string;

  /** Required before anything is shown. */
  title?: string;
  /** Required before anything is shown: the research question and approach, in a few sentences. */
  summary?: string;

  methodology?: { title: string; body: string }[];
  /** A text diagram, drawn like the ones in the software case studies. */
  diagram?: { caption: string; text: string };
  /** Images in public/images, as for the software projects. */
  figures?: ProjectMedia[];
  results?: { label: string; value: string; note?: string }[];
  /** A report, slides, a poster or a repository. `href` may be a file in public/. */
  documents?: { label: string; href: string }[];
};

export const research: ResearchProject[] = [
  {
    id: 'btp-1',
    programme: 'Bachelor Thesis Project I',
    supervisor: 'Dr. Priyadarshi Patnaik',
    department: 'Humanities and Social Sciences (HSS)',
    institution: 'IIT Kharagpur',
    // title: '',
    // summary: '',
  },
];

export type PublishedResearch = ResearchProject & { title: string; summary: string };

export const publishedResearch = research.filter((r): r is PublishedResearch => Boolean(r.title?.trim() && r.summary?.trim()));
