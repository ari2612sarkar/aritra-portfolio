/**
 * Core identity and contact data.
 * Source of truth: CV (Dec 2026), GitHub profile README, and direct confirmation.
 */

export const profile = {
  name: 'Aritra Sarkar',
  firstName: 'Aritra',
  role: 'AI & Backend Engineer',
  headline: 'Building Intelligent Systems.',
  headlineAccent: 'Engineering What Comes Next.',
  summary:
    'AI & Backend Engineer working across generative AI, machine learning, distributed systems and data-driven applications.',
  institution: 'IIT Kharagpur',
  institutionFull: 'Indian Institute of Technology, Kharagpur',
  degree: 'B.Tech (Hons.), Electrical Engineering',
  branch: 'Instrumentation Engineering',
  graduation: 'July 2027',
  location: 'Kharagpur, India',
  email: 'ari2612sarkar@gmail.com',
  github: 'https://github.com/ari2612sarkar',
  githubHandle: 'ari2612sarkar',
  linkedin: 'https://www.linkedin.com/in/aritra-sarkar-47a363296',
  resumePath: 'resume.pdf',
  siteUrl: 'https://ari2612sarkar.github.io/aritra-portfolio',
} as const;

/** Focus areas shown under the hero. */
export const focusAreas = [
  'Generative AI & LLM Systems',
  'Backend & Distributed Systems',
  'Machine Learning',
  'Data Engineering',
] as const;

/** The engineering philosophy shown in About. Written from evidence in the repositories. */
export const philosophy = [
  {
    title: 'Evidence over assertion',
    body:
      'Every claim should be traceable to a measurement or a cited source. In RAGent, a retrieved passage carries its document and page; in TenderLens, every extracted rule carries a verbatim quote that code re-checks against the page it came from. When the evidence is missing, the system says so rather than guessing.',
  },
  {
    title: 'Let models read, let code decide',
    body:
      'Language models are good at finding things in long, messy documents and bad at guaranteeing they did not invent one. The useful split is to let the model extract and let a deterministic, unit-tested rule engine produce the verdict. That is the core design of TenderLens, and the reason its decision layer is testable at all.',
  },
  {
    title: 'Measure before optimising',
    body:
      'In RAGent, per-stage timings showed the cross-encoder was ~98% of retrieval time. Micro-benchmarks ruled out thread count, truncation and batching before the real lever — candidate count — was found, which cut p50 retrieval latency 53.8% with effectively no retrieval quality loss.',
  },
  {
    title: 'Report the regime honestly',
    body:
      'ForgeGPT computes its own Chinchilla-optimal token budget and prints the shortfall at the top of every run, because a model trained on a corpus ~1230× smaller than compute-optimal is data-limited, not compute-limited. Naming the constraint is more useful than a number that implies otherwise.',
  },
] as const;
