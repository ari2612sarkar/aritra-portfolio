/**
 * Achievements — transcribed from the CV only. Nothing here is inferred.
 */

export type Achievement = {
  title: string;
  detail: string;
  year: string;
  org: string;
  kind: 'Competition' | 'Selection' | 'Fellowship' | 'Service';
};

export const achievements: Achievement[] = [
  {
    title: 'Kshitij × HCLTech NLP Hackathon — 1st Place',
    detail: 'Built an NLP assistant with RAG and function calling.',
    year: '2026',
    org: 'IIT Kharagpur',
    kind: 'Competition',
  },
  {
    title: 'Kshitij × HCLTech AI Hackathon — 1st Place',
    detail: 'Built an ML system for jet engine health and remaining-useful-life prediction.',
    year: '2026',
    org: 'IIT Kharagpur',
    kind: 'Competition',
  },
  {
    title: 'Amazon ML Summer School — Selected Mentee',
    detail: 'Selected from 150,000+ applicants for advanced ML training.',
    year: '2025',
    org: 'Amazon',
    kind: 'Selection',
  },
  {
    title: 'SRFP Summer Fellow, ICER',
    detail: 'Modelled a transcritical CO₂ facility using MATLAB.',
    year: '2025',
    org: 'IISc Bengaluru',
    kind: 'Fellowship',
  },
  {
    title: 'GC Hardware Modelling — Runners-Up',
    detail: 'Built a vision-based robotic limb system with IMU control.',
    year: '2026',
    org: 'IIT Kharagpur',
    kind: 'Competition',
  },
  {
    title: 'National Service Scheme — Member',
    detail: 'Two years contributing to campus and community initiatives.',
    year: '2023',
    org: 'IIT Kharagpur',
    kind: 'Service',
  },
];
