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
  /** How far the work has come. */
  stage?: string;
  /** Technologies used, by the names in skills.ts, whose logos then list this project. */
  stack?: string[];

  /** Required before anything is shown. */
  title?: string;
  /** Required before anything is shown: the research question and approach, in a few sentences. */
  summary?: string;

  /** A band of works the research is about. Files are in public/images, shown whole. */
  artworks?: { items: { file: string; width: number; height: number; title: string; detail: string }[]; credit: string };
  methodology?: { title: string; body: string }[];
  /** A text diagram, drawn like the ones in the software case studies. */
  diagram?: { caption: string; text: string };
  /** Images in public/images, as for the software projects. */
  figures?: ProjectMedia[];
  results?: { label: string; value: string; note?: string }[];
  /** What is not done or not shown yet. */
  open?: string[];
  /** A report, slides, a poster or a repository. `href` may be a file in public/. */
  documents?: { label: string; href: string }[];
};

/**
 * BTP-1 is transcribed from its repository, read on 30 Dec 2026. The counts come from
 * annotations/engine/statistics.json (12 Sept 2026) and were recounted from the raw files, the audit
 * figures from reports/contamination_audit.md, and the test count from a run of its suite that day.
 * The title is what the repository calls the project. The paintings are marked CC0 in its metadata
 * and were made before 1900.
 */
export const research: ResearchProject[] = [
  {
    id: 'btp-1',
    programme: 'Bachelor Thesis Project I',
    supervisor: 'Dr. Priyadarshi Patnaik',
    department: 'Humanities and Social Sciences (HSS)',
    institution: 'IIT Kharagpur',
    stage: 'Phases 1 and 2: dataset and annotation',
    stack: ['Python', 'Pydantic', 'FastAPI', 'Pandas', 'pytest'],
    title: 'AI-Based Folk-Art Style Analysis',
    summary:
      'How closely does a painting follow a folk-art tradition, and can a system show why? The first two phases build what that question needs: a dataset of Indian folk and Mughal art in which every image keeps its source and licence, and an annotation engine that records every disagreement about a painting instead of overwriting it.',
    artworks: {
      items: [
        { file: 'art-elephant', width: 385, height: 620, title: 'Mahant of Tarakeshwar Rides on an Elephant', detail: 'Kalighat, 19th century' },
        { file: 'art-rumal', width: 849, height: 600, title: 'Kalamkari Rumal', detail: 'Kalamkari, 17th century' },
        { file: 'art-radha-krishna', width: 384, height: 620, title: 'Radha and Krishna', detail: 'Kalighat, 19th century' },
        { file: 'art-mewar', width: 837, height: 600, title: 'Maharana Jagat Singh II of Mewar Dressed as a Bhil', detail: 'Mewar court, 18th century' },
        { file: 'art-vasudeva', width: 355, height: 620, title: 'A Serpent Protects Vasudeva', detail: 'Kalighat, 19th century' },
      ],
      credit: 'Five works from the dataset, released as CC0 by the Cleveland Museum of Art and The Metropolitan Museum of Art.',
    },
    methodology: [
      {
        title: 'Collect with provenance',
        body: 'Folk-art images come from open museum collections first and Wikimedia Commons second. Each keeps its source, licence and an authenticity grade, and four hashes catch duplicates.',
      },
      {
        title: 'Audit what was collected',
        body: 'A trusted museum can hold the right subject in the wrong style. Rules over the catalogue text flagged 65 of 728 images for a second look. Nothing is deleted.',
      },
      {
        title: 'Ask the model to observe, not to identify',
        body: 'The vision model is told the tradition from the catalogue and describes what it sees. Colour, saturation and edge density are measured from the pixels and used to check it.',
      },
      {
        title: 'Keep every disagreement',
        body: 'Each statement is a claim with its author, evidence and confidence. Claims are never changed. A resolver weighs them into a result that can be rebuilt at any time.',
      },
      {
        title: 'Say what the data cannot support',
        body: 'A field such as artist similarity stays unsupported, with the reason, until enough artists have enough works. No value is guessed in its place.',
      },
      {
        title: 'Make it reviewable',
        body: 'A read-only dashboard shows each painting with its claims, their sources and the conflicts that wait for an expert.',
      },
    ],
    diagram: {
      caption: 'Facts, measurements, model output and human labels all enter as claims. Only the resolver turns them into an answer.',
      text: `Museum collections ──┐
                     ├─► collect ─► filter, hash, grade ─► 734 image records
Wikimedia Commons ───┘                                             │
                                                                   ▼
 catalogue facts ────┐                                  contamination audit
 pixel measurements ─┼─► claims ──► resolver ──┬─► resolved fields
 vision model ───────┤  (append-only)          ├─► conflicts, for an expert
 human labels ───────┘                         └─► unsupported, with the reason`,
    },
    figures: [
      {
        file: 'folkart-explorer',
        width: 1440,
        alt: 'Annotation dashboard listing Kalighat paintings with their titles, identifiers and resolution status',
        caption: 'The corpus explorer, filtered to the 100 Kalighat paintings.',
      },
      {
        file: 'folkart-conflict',
        width: 1440,
        alt: 'Dashboard record of an 18th-century Mewar painting with 76 claims and 14 conflicts',
        caption: 'A painting the audit flagged: catalogued as Bhil for its subject, but made at the Mewar court. Fourteen conflicts wait for an expert.',
      },
    ],
    results: [
      { label: 'Images catalogued', value: '734', note: '369 folk and 365 Mughal, across 12 traditions' },
      { label: 'Claims recorded', value: '5,482', note: 'Each with its author and source' },
      { label: 'Conflicts kept open', value: '103', note: '99 of them need an expert' },
      { label: 'Images flagged by the audit', value: '65', note: 'Of 728 checked' },
      { label: 'Model agreement with hand labels', value: '0.62', note: 'Over 201 comparisons, short of the 0.75 the project asks of each field' },
      { label: 'Automated tests', value: '384', note: 'All passing, 1 skipped' },
    ],
    open: [
      'No style model has been trained yet. These phases prepare the evidence for one.',
      'Coverage is uneven: 100 Kalighat images, but only 2 Cheriyal and 3 Bhil.',
      'The vision model has labelled a small pilot, not the whole dataset, and its labels still need human review.',
    ],
  },
];

export type PublishedResearch = ResearchProject & { title: string; summary: string };

export const publishedResearch = research.filter((r): r is PublishedResearch => Boolean(r.title?.trim() && r.summary?.trim()));
