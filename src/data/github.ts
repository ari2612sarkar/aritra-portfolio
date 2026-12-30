/**
 * GitHub repository highlights.
 * Counts were taken from the repositories cloned on 25 Dec 2026. They are static
 * because the site is a static build with no API key and no server.
 */

export type RepoHighlight = {
  name: string;
  repo: string;
  description: string;
  language: string;
  tests?: number;
  caseStudy?: string;
};

export const repoHighlights: RepoHighlight[] = [
  {
    name: 'tenderlens',
    repo: 'https://github.com/ari2612sarkar/tenderlens',
    description: 'Tender eligibility and risk analysis with cited evidence and a deterministic rule engine.',
    language: 'Python · TypeScript',
    tests: 65,
    caseStudy: 'tenderlens',
  },
  {
    name: 'RAGent',
    repo: 'https://github.com/ari2612sarkar/RAGent',
    description: 'Agentic conversational RAG over PDFs with self-grading retrieval and a full evaluation harness.',
    language: 'Python',
    tests: 135,
    caseStudy: 'ragent',
  },
  {
    name: 'ProductIQ',
    repo: 'https://github.com/ari2612sarkar/ProductIQ',
    description: 'Six-agent product intelligence engine with an AST-validated, read-only SQL layer.',
    language: 'Python · TypeScript',
    tests: 22,
    caseStudy: 'productiq',
  },
  {
    name: 'Forge_GPT',
    repo: 'https://github.com/ari2612sarkar/Forge_GPT',
    description: 'Decoder-only LLM written from scratch in PyTorch, phase-gated by 267 acceptance tests.',
    language: 'Python',
    tests: 267,
    caseStudy: 'forgegpt',
  },
  {
    name: 'Weather_Awareness_Truck_Routing_System',
    repo: 'https://github.com/ari2612sarkar/Weather_Awareness_Truck_Routing_System',
    description: 'Truck routing scored by the forecast at each checkpoint’s arrival time.',
    language: 'Python · TypeScript',
    tests: 104,
    caseStudy: 'weather-aware-truck-routing',
  },
  {
    name: 'LLM_Inference_Lab',
    repo: 'https://github.com/ari2612sarkar/LLM_Inference_Lab',
    description: 'Local LLM inference observatory: TTFT/TPOT metrics, SJF scheduling, VRAM circuit breaker.',
    language: 'Python',
    caseStudy: 'llm-inference-lab',
  },
  {
    name: 'RevenueOS',
    repo: 'https://github.com/ari2612sarkar/RevenueOS',
    description: 'Revenue-recovery workflow combining ML predictions with explicit policy controls and auditability.',
    language: 'Python',
    tests: 67,
  },
  {
    name: 'Disclai_MnA_Intelligence_System',
    repo: 'https://github.com/ari2612sarkar/Disclai_MnA_Intelligence_System',
    description: 'Evidence-grounded analysis of M&A documents, provisions and cross-document dependencies.',
    language: 'Python · TypeScript',
    tests: 10,
  },
  {
    name: 'PayPulse',
    repo: 'https://github.com/ari2612sarkar/PayPulse',
    description: 'Digital payments analytics: 41 SQL models covering reliability, cohorts and merchant growth.',
    language: 'SQL · Python',
    tests: 44,
    caseStudy: 'paypulse',
  },
  {
    name: 'EEG-Psychoacoustic-Cluster-Decoder',
    repo: 'https://github.com/ari2612sarkar/EEG-Psychoacoustic-Cluster-Decoder',
    description: 'Decoding which of four sound clusters a listener hears from 14-channel EEG, with leak-free cross-validation.',
    language: 'Python · TypeScript',
    tests: 27,
  },
  {
    name: 'ManuVision',
    repo: 'https://github.com/ari2612sarkar/ManuVision',
    description: 'Palm-leaf manuscript research system: denoising, line segmentation, damage detection, transcription.',
    language: 'Python',
  },
  {
    name: 'NIRMAAN-AI',
    repo: 'https://github.com/ari2612sarkar/NIRMAAN-AI',
    description: 'Municipal waste operations platform: forecasting, risk scoring, route optimisation, what-if simulation.',
    language: 'Python · TypeScript',
    tests: 13,
  },
  {
    name: 'Algorithmic_Trading_System',
    repo: 'https://github.com/ari2612sarkar/Algorithmic_Trading_System',
    description: 'NSE research and backtesting platform with technical features, predictive models and risk controls.',
    language: 'Python',
  },
];

/** Verifiable aggregate facts about the public GitHub account. */
export const githubStats = [
  { label: 'Public repositories', value: '29' },
  { label: 'Test functions in featured repos', value: '637' },
  { label: 'Primary languages', value: 'Python, TypeScript, SQL' },
  { label: 'Featured case studies', value: '8' },
] as const;
