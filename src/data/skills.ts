/**
 * The logo wall in Technical Expertise.
 *
 * Sources: the CV's skills section, the stacks in projects.ts and experience.ts, and the list Aritra
 * gave on 30 Dec 2026. `about` says what a technology is for, never how well it is known. Where it
 * was used is not written here: it is looked up in projects.ts, research.ts and experience.ts by `name` and
 * `alias`, so it cannot claim more than they do. No match shows no claim.
 *
 * Logos are in public/icons and come from scripts/icons.mjs. `dark` marks those with a second
 * version for the dark theme.
 */
import { experience } from '@/data/experience';
import { projects } from '@/data/projects';
import { publishedResearch } from '@/data/research';

export type Skill = {
  name: string;
  /** File in public/icons. Without one, the initials are shown. */
  icon?: string;
  dark?: true;
  about: string;
  /** Other names for it in the stack lists. */
  alias?: string[];
};
export type SkillGroup = { id: string; title: string; about: string; skills: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    about: 'Python for most services and models, alongside C, C++ and the languages of the web.',
    skills: [
      { name: 'Python', icon: 'python', about: 'Services, pipelines and model code.', alias: ['Python 3.10+', 'Python 3.11', 'Python 3.12'] },
      { name: 'C', icon: 'c', dark: true, about: 'Close to the machine, with memory managed by hand.' },
      { name: 'C++', icon: 'cplusplus', about: 'Compiled code for work where speed matters.' },
      { name: 'JavaScript', icon: 'javascript', about: 'Behaviour in the browser and on Node.js.', alias: ['Vanilla JS'] },
      { name: 'TypeScript', icon: 'typescript', about: 'JavaScript with types that are checked before it runs.' },
      { name: 'HTML', icon: 'html5', about: 'Page structure that browsers and screen readers understand.' },
      { name: 'CSS', icon: 'css3', about: 'Layout, themes and motion.' },
      { name: 'Bash', icon: 'bash', dark: true, about: 'Scripts for builds, setup and automation.' },
    ],
  },
  {
    id: 'web',
    title: 'Frontend and Backend',
    about: 'APIs and services, and the interfaces that show what they computed.',
    skills: [
      { name: 'FastAPI', icon: 'fastapi', about: 'Typed, asynchronous Python APIs.' },
      { name: 'Flask', icon: 'flask', dark: true, about: 'Small Python web applications.' },
      { name: 'Django', icon: 'django', dark: true, about: 'Python web framework, used with Django REST Framework for APIs.' },
      { name: 'Node.js', icon: 'nodejs', about: 'JavaScript on the server.' },
      { name: 'Express.js', icon: 'express', dark: true, about: 'Routing and middleware for Node.js services.' },
      { name: 'EJS', icon: 'ejs', dark: true, about: 'HTML templates rendered on the server.' },
      { name: 'React', icon: 'react', dark: true, about: 'Interfaces built from components.' },
      { name: 'Next.js', icon: 'nextjs', dark: true, about: 'React with routing and server rendering.' },
      { name: 'Vite', icon: 'vite', dark: true, about: 'Development server and build for front ends.' },
      { name: 'Tailwind CSS', icon: 'tailwindcss', about: 'Styling with a shared set of design tokens.', alias: ['Tailwind'] },
      { name: 'Bootstrap', icon: 'bootstrap', about: 'Ready-made responsive layout and components.' },
      { name: 'Leaflet', icon: 'leaflet', dark: true, about: 'Interactive maps.' },
      { name: 'Streamlit', icon: 'streamlit', about: 'Data and model front ends in plain Python.' },
      { name: 'Gradio', icon: 'gradio', about: 'Quick interfaces for trying a model.' },
      { name: 'MQTT', icon: 'mqtt', dark: true, about: 'Lightweight messaging between devices and services.' },
      { name: 'JWT', icon: 'jwt', dark: true, about: 'Signed tokens that can be verified offline.', alias: ['ES256 JWT'] },
    ],
  },
  {
    id: 'ai',
    title: 'AI, Machine Learning and LLMs',
    about: 'Training and evaluating models, and building retrieval and agent systems around them.',
    skills: [
      { name: 'PyTorch', icon: 'pytorch', about: 'Neural networks and training loops.' },
      { name: 'TensorFlow', icon: 'tensorflow', about: 'Training and serving neural networks.', alias: ['TensorFlow/Keras'] },
      { name: 'Keras', icon: 'keras', about: 'High-level neural network API.', alias: ['TensorFlow/Keras'] },
      { name: 'Scikit-learn', icon: 'scikitlearn', dark: true, about: 'Classical models, preprocessing and evaluation.', alias: ['scikit-learn'] },
      { name: 'XGBoost', about: 'Gradient-boosted trees for tabular data.' },
      { name: 'Hugging Face Transformers', icon: 'huggingface', about: 'Pretrained language models.', alias: ['Transformers'] },
      { name: 'Sentence Transformers', icon: 'huggingface', about: 'Embeddings and cross-encoders for search and reranking.', alias: ['Cross-Encoder'] },
      { name: 'LangChain', icon: 'langchain', dark: true, about: 'Building blocks for applications on language models.' },
      { name: 'LangGraph', icon: 'langgraph', dark: true, about: 'Agents as explicit state machines.' },
      { name: 'Claude', icon: 'claude', about: 'Language models by Anthropic.' },
      { name: 'Gemini', icon: 'gemini', about: 'Language models by Google.' },
      { name: 'OpenAI', icon: 'openai', dark: true, about: 'Language models by OpenAI.' },
      { name: 'Mistral', icon: 'mistral', about: 'Language models by Mistral AI.' },
      { name: 'Ollama', icon: 'ollama', dark: true, about: 'Running language models on a local machine.' },
      { name: 'Amazon Bedrock', icon: 'bedrock', about: 'Hosted language models on AWS.' },
      { name: 'OpenCV', icon: 'opencv', dark: true, about: 'Image processing and computer vision.' },
    ],
  },
  {
    id: 'data',
    title: 'Data and Databases',
    about: 'From a data frame to SQL and vector search, with the checks in between.',
    skills: [
      { name: 'Pandas', icon: 'pandas', dark: true, about: 'Tables in memory: cleaning, joining and grouping.', alias: ['pandas'] },
      { name: 'NumPy', icon: 'numpy', about: 'Arrays and numerical computing.' },
      { name: 'SciPy', icon: 'scipy', dark: true, about: 'Statistics and scientific computing.' },
      { name: 'Matplotlib', icon: 'matplotlib', about: 'Plots, down to the last tick mark.' },
      { name: 'Seaborn', icon: 'seaborn', about: 'Statistical charts.' },
      { name: 'FAISS', icon: 'faiss', about: 'Vector similarity search, by Meta.' },
      { name: 'Qdrant', icon: 'qdrant', about: 'A database for vector search with filters.' },
      { name: 'PostgreSQL', icon: 'postgresql', about: 'Relational database.' },
      { name: 'SQLite', icon: 'sqlite', dark: true, about: 'A SQL database in a single file.' },
      { name: 'DuckDB', icon: 'duckdb', about: 'Analytical SQL inside the application.' },
      { name: 'ClickHouse', icon: 'clickhouse', dark: true, about: 'Analytical SQL over very large tables.' },
      { name: 'MongoDB', icon: 'mongodb', about: 'Document database.' },
      { name: 'Redis', icon: 'redis', about: 'In-memory cache and queues.' },
      { name: 'SQLAlchemy', icon: 'sqlalchemy', dark: true, about: 'Database models and queries in Python.' },
      { name: 'Pydantic', icon: 'pydantic', about: 'Schemas that validate data as it arrives.' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools and Development',
    about: 'Version control, notebooks, tests and engineering simulation.',
    skills: [
      { name: 'Git', icon: 'git', about: 'Version control.' },
      { name: 'GitHub', icon: 'github', dark: true, about: 'Code hosting, review and continuous integration.' },
      { name: 'Jupyter', icon: 'jupyter', dark: true, about: 'Notebooks for exploration and analysis.' },
      { name: 'Anaconda', icon: 'anaconda', about: 'Python environments and packages.' },
      { name: 'pytest', icon: 'pytest', about: 'Tests for Python code.' },
      { name: 'Playwright', icon: 'playwright', about: 'Tests that drive a real browser.' },
      { name: 'MATLAB / Simulink', icon: 'matlab', about: 'Modelling and simulation of dynamic systems.', alias: ['MATLAB', 'Simulink'] },
      { name: 'Arduino IDE', icon: 'arduino', about: 'Programming microcontroller boards.' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud and Operations',
    about: 'Packaging, deploying and watching what runs.',
    skills: [
      { name: 'Docker', icon: 'docker', about: 'Applications packaged with everything they need.' },
      { name: 'Kubernetes', icon: 'kubernetes', about: 'Running containers across machines.' },
      { name: 'Argo CD', icon: 'argocd', about: 'Deployments driven from a Git repository.' },
      { name: 'Render', icon: 'render', dark: true, about: 'Hosting for web services and static sites.' },
      { name: 'Vercel', icon: 'vercel', dark: true, about: 'Hosting for front ends and serverless functions.' },
      { name: 'AWS Lambda', icon: 'lambda', about: 'Functions that run on demand.' },
      { name: 'Step Functions', icon: 'stepfunctions', about: 'Multi-step workflows on AWS.' },
      { name: 'Amazon S3', icon: 's3', about: 'Object storage.', alias: ['S3'] },
      { name: 'DynamoDB', icon: 'dynamodb', about: 'Key-value database on AWS.' },
      { name: 'Prometheus', icon: 'prometheus', about: 'Metrics collection and alerts.' },
      { name: 'Grafana', icon: 'grafana', about: 'Dashboards for metrics.' },
    ],
  },
];

/** Projects and roles whose own stack list names the technology. */
export function usedIn({ name, alias = [] }: Skill): string[] {
  const names = new Set([name, ...alias]);
  const lists = (stack: string[]) => stack.some((s) => names.has(s));
  // "Prometheus Consulting Services" is a role, and is matched on its stack like any other.
  return [
    ...projects.filter((p) => lists(p.stack)).map((p) => p.name),
    ...publishedResearch.filter((r) => lists(r.stack ?? [])).map((r) => r.title),
    ...experience.filter((e) => lists(e.stack)).map((e) => e.company.split(',')[0]),
  ];
}
