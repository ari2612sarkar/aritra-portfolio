/**
 * What the technologies in skills.ts are used for, grouped as capabilities. Drawn from the CV skills
 * section and cross-checked against what actually appears in the repositories. Anything with a logo
 * of its own is in skills.ts and is not repeated here.
 */

export type ExpertiseGroup = {
  id: string;
  title: string;
  description: string;
  methods: string[];
};

export const expertise: ExpertiseGroup[] = [
  {
    id: 'genai',
    title: 'Generative AI & LLM Systems',
    description:
      'Retrieval pipelines with grounded citations, agentic workflows as explicit state machines, structured extraction with schema validation, and the evaluation harnesses that tell you whether any of it works.',
    methods: [
      'RAG & hybrid retrieval',
      'Cross-encoder reranking',
      'Structured extraction',
      'Retrieval evaluation',
      'LLM routing & failover',
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Distributed Systems',
    description:
      'Python services built to behave predictably under concurrency and failure: atomic job claiming, lease and heartbeat recovery, idempotent ingestion, and authorisation that works offline.',
    methods: [
      'Background job orchestration',
      'Atomic claiming · leases',
      'Idempotent ingestion',
      'REST API design',
      'ES256 token verification',
    ],
  },
  {
    id: 'ml',
    title: 'Machine Learning & Deep Learning',
    description:
      'Supervised modelling with honest evaluation, transformer internals implemented from first principles, and computer-vision pipelines, judged on per-class metrics rather than headline accuracy.',
    methods: [
      'Transformer architecture',
      'RoPE · RMSNorm · SwiGLU',
      'Quantisation (INT8/INT4)',
      'Feature engineering',
      'Model evaluation',
    ],
  },
  {
    id: 'data',
    title: 'Data Engineering & Analytics',
    description:
      'Analytical SQL at depth, metrics pipelines, anomaly detection with transparent statistics, and safety layers that make database access by an automated agent defensible.',
    methods: [
      'sqlglot AST validation',
      'Metrics & cohort analysis',
      'Experiment statistics',
      'Anomaly detection',
    ],
  },
  {
    id: 'fullstack',
    title: 'Full-Stack Application Development',
    description:
      'Interfaces that present server-computed truth rather than re-deriving it, with explicit loading, empty, partial and failure states instead of a generic error.',
    methods: [
      'Server-Sent Events',
      'Accessible components',
    ],
  },
  {
    id: 'foundations',
    title: 'Engineering Foundations',
    description:
      'Languages and practices underneath the rest: testing as specification, phase-gated delivery, and infrastructure defined in code.',
    methods: [
      'Test design',
      'CI workflows',
      'Infrastructure as code with AWS CDK',
      'Observability & tracing',
    ],
  },
];

/** "Engineering Approach" section content. */
export const approach = [
  {
    id: 'ai',
    title: 'AI systems',
    principle: 'Separate what can hallucinate from what decides.',
    body:
      'A language model extracts and explains; deterministic, tested code produces the verdict. Every claim carries a citation that code re-verifies against its source, and anything unverified degrades to "check this yourself" rather than to a confident answer.',
  },
  {
    id: 'reliability',
    title: 'Reliability',
    principle: 'Design for the second attempt.',
    body:
      'Jobs are claimed atomically so two workers cannot take the same one; leases and heartbeats reclaim work from a process that died mid-run; ingestion is idempotent so a replay converges instead of double-counting. Failure is a state the system has a plan for.',
  },
  {
    id: 'measurement',
    title: 'Measurement',
    principle: 'Find the bottleneck before choosing the fix.',
    body:
      'Per-stage instrumentation first, micro-benchmarks to eliminate candidate causes, and only then an optimisation. Results get committed as artefacts so a number in a README can be traced back to the run that produced it.',
  },
  {
    id: 'product',
    title: 'Product',
    principle: 'The failure states are the product.',
    body:
      'Loading, empty, partial-data, provider-outage and not-found are designed explicitly, because the demo path is the easy part. Missing data is shown as unknown, never as the safest value. A tool that looks best when it knows least is worse than no tool.',
  },
] as const;
