/**
 * The four cards after the hero. Skills are a subset of skills.ts and expertise.ts, and each
 * card names only projects whose case study demonstrates that discipline.
 */
export type Capability = {
  id: string;
  title: string;
  /** File name of the still shown when the field is not running. */
  scene: 'agents' | 'backend' | 'data' | 'learning';
  body: string;
  skills: string[];
  projects: string[];
};

export const capabilities: Capability[] = [
  {
    id: 'agentic-ai',
    title: 'Agentic AI',
    scene: 'agents',
    body: 'Agents built as explicit state machines. One coordinates, others use tools, and plain code checks the result.',
    skills: ['LangGraph · LangChain', 'RAG & hybrid retrieval', 'Structured extraction', 'Retrieval evaluation'],
    projects: ['tenderlens', 'ragent', 'productiq'],
  },
  {
    id: 'backend-engineering',
    title: 'Backend Engineering',
    scene: 'backend',
    body: 'Python services that stay predictable under concurrency and failure, from the API down to storage.',
    skills: ['FastAPI · Flask · Django', 'Background jobs', 'REST API design', 'Docker · Kubernetes'],
    projects: ['weather-aware-truck-routing', 'llm-inference-lab'],
  },
  {
    id: 'data-engineering',
    title: 'Data Engineering',
    scene: 'data',
    body: 'Pipelines that validate what arrives, survive a retry and end in SQL you can trust.',
    skills: ['PostgreSQL · MongoDB', 'ClickHouse', 'SQLAlchemy · Pydantic', 'Anomaly detection'],
    projects: ['paypulse', 'productiq'],
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    scene: 'learning',
    body: 'Models understood from the inside: transformer internals written by hand, honest evaluation and efficient inference.',
    skills: ['PyTorch · TensorFlow/Keras', 'Transformer architecture', 'Quantisation (INT8/INT4)', 'Model evaluation'],
    projects: ['forgegpt', 'f1-podium-predictor'],
  },
];
