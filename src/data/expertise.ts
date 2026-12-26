/**
 * Technical expertise, grouped as capabilities rather than a logo wall.
 * Technology lists are drawn from the CV skills section and cross-checked against
 * what actually appears in the repositories.
 */

export type ExpertiseGroup = {
  id: string;
  title: string;
  description: string;
  items: string[];
};

export const expertise: ExpertiseGroup[] = [
  {
    id: 'genai',
    title: 'Generative AI & LLM Systems',
    description:
      'Retrieval pipelines with grounded citations, agentic workflows as explicit state machines, structured extraction with schema validation, and the evaluation harnesses that tell you whether any of it works.',
    items: [
      'RAG & hybrid retrieval',
      'LangGraph · LangChain',
      'Cross-encoder reranking',
      'FAISS · Qdrant',
      'Sentence Transformers',
      'Claude · Gemini · Mistral',
      'Amazon Bedrock',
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
    items: [
      'FastAPI · Flask · Django',
      'Background job orchestration',
      'Atomic claiming · leases',
      'Idempotent ingestion',
      'REST API design',
      'MQTT',
      'ES256 JWT',
      'Kubernetes · ArgoCD',
      'Docker',
      'Redis',
    ],
  },
  {
    id: 'ml',
    title: 'Machine Learning & Deep Learning',
    description:
      'Supervised modelling with honest evaluation, transformer internals implemented from first principles, and computer-vision pipelines, judged on per-class metrics rather than headline accuracy.',
    items: [
      'PyTorch · TensorFlow/Keras',
      'scikit-learn · XGBoost',
      'Transformer architecture',
      'RoPE · RMSNorm · SwiGLU',
      'Quantisation (INT8/INT4)',
      'Feature engineering',
      'Model evaluation',
      'OpenCV',
      'NumPy · SciPy · Pandas',
    ],
  },
  {
    id: 'data',
    title: 'Data Engineering & Analytics',
    description:
      'Analytical SQL at depth, metrics pipelines, anomaly detection with transparent statistics, and safety layers that make database access by an automated agent defensible.',
    items: [
      'PostgreSQL · MongoDB',
      'ClickHouse',
      'SQLAlchemy · Pydantic',
      'sqlglot AST validation',
      'Metrics & cohort analysis',
      'Experiment statistics',
      'Anomaly detection',
      'Prometheus · Grafana',
    ],
  },
  {
    id: 'fullstack',
    title: 'Full-Stack Application Development',
    description:
      'Interfaces that present server-computed truth rather than re-deriving it, with explicit loading, empty, partial and failure states instead of a generic error.',
    items: [
      'React · TypeScript',
      'Vite · Tailwind CSS',
      'Next.js',
      'Leaflet',
      'Streamlit · Gradio',
      'Server-Sent Events',
      'Accessible components',
    ],
  },
  {
    id: 'foundations',
    title: 'Engineering Foundations',
    description:
      'Languages and practices underneath the rest: testing as specification, phase-gated delivery, and infrastructure defined in code.',
    items: [
      'Python · C/C++ · SQL',
      'JavaScript · Bash',
      'pytest · test design',
      'Git · CI workflows',
      'AWS (Lambda, Step Functions, S3, DynamoDB)',
      'AWS CDK',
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
