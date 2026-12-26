/**
 * Professional experience.
 *
 * VERIFICATION NOTES, read before editing:
 *  - Prometheus, PathX and RMgX entries (titles, dates, locations, bullet metrics)
 *    are transcribed from the CV PDF dated Dec 2026. Titles are the CV's exact wording.
 *  - Headline is not in that CV (the role began 7 Dec 2026, after it was written).
 *    Its details come from direct confirmation by Aritra, who confirmed on
 *    26 Dec 2026 that the title to show is Software Engineering Intern. That
 *    matches the GitHub profile README (updated 19 Dec 2026).
 *    Keep this entry in general technical terms.
 *  - The IIT Kharagpur entry (June to July 2026) is not in that CV either. Its title,
 *    dates and figures were supplied by Aritra on 26 Dec 2026.
 *  - The IISc fellowship is in the CV as "SRFP 2025, ICER IISc Bengaluru". Its dates,
 *    supervisor and bullets, and the Ministry of Defence guidance on PathX, were
 *    supplied by Aritra on 26 Dec 2026.
 */

export type Experience = {
  id: string;
  company: string;
  role: string;
  titleNote?: string;
  period: string;
  start: string;
  end: string | null;
  location?: string;
  /** Who the work was guided by, shown as "Under the guidance of ...". */
  guidance?: string;
  summary: string;
  highlights: string[];
  stack: string[];
  source: 'CV' | 'Direct confirmation' | 'GitHub profile';
};

export const experience: Experience[] = [
  {
    id: 'headline',
    company: 'Headline Marketing Agency',
    role: 'Software Engineering Intern',
    period: 'Dec 2026 - Present',
    start: '2026-12-07',
    end: null,
    location: 'Berlin, Germany (Remote)',
    summary:
      'Backend and data-platform engineering, covering background processing, data ingestion and integrations with platforms such as Amazon Ads.',
    highlights: [
      'Background job processing, with a focus on reliability under concurrency and failure.',
      'Data ingestion pipelines that are safe to retry.',
      'Third-party API integrations and data synchronisation.',
    ],
    stack: ['Python', 'FastAPI', 'NoSQL', 'Analytical databases', 'Kubernetes'],
    source: 'Direct confirmation',
  },
  {
    id: 'prometheus',
    company: 'Prometheus Consulting Services',
    role: 'GenAI Engineering Intern',
    period: 'Sept 2026 - Nov 2026',
    start: '2026-09-01',
    end: '2026-11-30',
    location: 'Gurugram, Haryana',
    summary:
      'Built a Dockerised FastAPI resume-parsing service converting CVs to structured JSON using Gemini and Claude with schema validation, then measured it against an LLM baseline.',
    highlights: [
      'Built a Dockerised FastAPI parser converting resumes to JSON using Gemini, Claude and schema validation.',
      'Evaluated JEV relevance gating against an LLM baseline: 80/81 vs 79/81 correct, with median latency 323 ms vs 1.21 s across 1,000+ CVs.',
      'Added LLM routing, failover, cost monitoring and deduplication; caching cut repeat parsing from 6.05 s to 0.24 s.',
    ],
    stack: ['Python', 'FastAPI', 'Docker', 'Gemini', 'Claude', 'Pydantic'],
    source: 'CV',
  },
  {
    id: 'iitkgp',
    company: 'Dr. Ashish Hota, Department of Electrical Engineering, IIT Kharagpur',
    role: 'Software Engineering Intern',
    period: 'June 2026 - July 2026',
    start: '2026-06-01',
    end: '2026-07-31',
    summary:
      'A CSRankings-inspired platform that ranks 69 Indian electrical engineering departments by their published research.',
    highlights: [
      'Built a CSRankings-inspired platform ranking 69 Indian EE departments, with IIT Kharagpur ranked 5th, using Python, FastAPI, OpenAlex and Crossref.',
      'Engineered publication attribution using faculty metadata and fractional authorship, quantifying research output across 13 EE areas.',
      'Deployed institution and faculty research analytics with FastAPI and Vercel, so publications and research performance can be explored interactively.',
    ],
    stack: ['Python', 'FastAPI', 'OpenAlex', 'Crossref', 'Vercel'],
    source: 'Direct confirmation',
  },
  {
    id: 'pathx',
    company: 'PathX Advanced Systems',
    role: 'Agentic AI and Backend Engineering Intern',
    period: 'May 2026 - Aug 2026',
    start: '2026-05-01',
    end: '2026-08-31',
    location: 'Gurugram, Haryana',
    guidance: 'the Ministry of Defence, New Delhi',
    summary:
      'Backend services for autonomous drone missions: MQTT telemetry, mission planning, fleet management and offline-verifiable mission authorisation.',
    highlights: [
      'Built Python/FastAPI services with MQTT and Docker for autonomous drone missions in civil and defence applications.',
      'Implemented ES256 JWT authentication with offline signature verification, so a drone can authorise a time-bound mission without network access to the issuer.',
      'Integrated real-time telemetry, mission planning, fleet management and drone–pad communication for distributed autonomy.',
    ],
    stack: ['Python', 'FastAPI', 'MQTT', 'Docker', 'ES256 JWT'],
    source: 'CV',
  },
  {
    id: 'rmgx',
    company: 'RMgX Technologies LLP',
    role: 'AI Intern',
    period: 'Dec 2025 - Feb 2026',
    start: '2025-12-01',
    end: '2026-02-28',
    location: 'Gurugram, Haryana',
    summary:
      'Document-processing pipelines for Statement of Work analysis: PDF parsing, OCR, table detection and structured extraction behind a LangGraph multi-agent workflow.',
    highlights: [
      'Built a LangGraph multi-agent SOW analysis system processing PDFs up to 100 pages using hierarchical transformers.',
      'Developed a Python pipeline with PyMuPDF, Tesseract OCR, TATR table detection and structured JSON extraction.',
      'Reduced manual SOW review time by 80% through financial, technical, risk and timeline analysis with QA validation.',
    ],
    stack: ['Python', 'LangGraph', 'PyMuPDF', 'Tesseract OCR', 'TATR'],
    source: 'CV',
  },
  {
    id: 'iisc',
    company: 'Interdisciplinary Centre for Energy Research (ICER), Indian Institute of Science (IISc)',
    role: 'Summer Research Fellow',
    period: 'May 2025 - July 2025',
    start: '2025-05-01',
    end: '2025-07-31',
    location: 'Bengaluru, Karnataka',
    guidance: 'Prof. Pramod Kumar, Professor & Chairperson, ICER, IISc',
    summary:
      'Modelling and simulation of transcritical CO₂-based thermal systems, including work on a cooling system for an Indian Navy application.',
    highlights: [
      'Contributed to modelling and simulation work involving a cooling system for an Indian Navy application.',
      'Worked on transcritical CO₂-based thermal systems, using MATLAB, Simulink and Simscape for system modelling and analysis.',
      'Developed and analysed dynamic models involving heat exchangers and control-system behaviour.',
      'Gained research experience in thermal engineering, energy systems, system dynamics and control-oriented simulation.',
    ],
    stack: ['MATLAB', 'Simulink', 'Simscape'],
    source: 'Direct confirmation',
  },
];

export const education = {
  institute: 'Indian Institute of Technology, Kharagpur',
  degree: 'Bachelor of Technology (Hons.), Electrical Engineering',
  branch: 'Instrumentation Engineering',
  period: '2023 - 2027',
  expected: 'Expected July 2027',
} as const;
