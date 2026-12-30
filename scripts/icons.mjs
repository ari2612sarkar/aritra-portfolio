/**
 * Collects the technology logos in public/icons from three published icon sets, so the site ships
 * only the ones it shows and loads nothing from elsewhere.
 *
 *   npm install --no-save simple-icons devicon @iconify-json/logos @lobehub/icons-static-svg svgo
 *   node scripts/icons.mjs
 *
 * Licences: simple-icons and gilbarbara/logos are CC0, devicon and lobehub/icons are MIT. The logos
 * themselves belong to their owners. Set ICON_PACKAGES to a node_modules folder kept elsewhere.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const modules = path.resolve(process.env.ICON_PACKAGES ?? 'node_modules');
const require = createRequire(path.join(modules, 'index.js'));
const { optimize } = require('svgo');
const simple = require('simple-icons');
const logos = require('@iconify-json/logos/icons.json');
const out = new URL('../public/icons/', import.meta.url);

const INK = '#1d2119';
const PAPER = '#f6efe9';
/** One colour marks, with the colour for each theme. */
const mono = (slug, light, dark) => ({ from: `si:${slug}`, light, dark });

const icons = {
  python: 'logos:python',
  c: mono('c', '#5f7790', '#a8b9cc'),
  cplusplus: 'devicon:cplusplus/cplusplus-original',
  javascript: 'logos:javascript',
  typescript: 'logos:typescript-icon',
  html5: 'devicon:html5/html5-original',
  css3: 'devicon:css3/css3-original',
  bash: mono('gnubash', '#3f7a14', '#4eaa25'),

  nodejs: 'devicon:nodejs/nodejs-original',
  express: mono('express', INK, PAPER),
  ejs: mono('ejs', '#6f8516', '#b4ca65'),
  bootstrap: 'logos:bootstrap',
  react: { from: 'logos:react', onLight: { '#00d8ff': '#087ea4' }, dark: {} },
  tailwindcss: 'logos:tailwindcss-icon',
  vite: { from: 'logos:vite-icon', darkFrom: 'logos:vite-icon-dark' },
  nextjs: mono('nextdotjs', INK, PAPER),
  leaflet: mono('leaflet', '#199900', '#3fbf26'),
  flask: mono('flask', '#24879b', '#3babc3'),
  fastapi: 'logos:fastapi-icon',
  django: mono('django', '#092e20', '#44b78b'),
  streamlit: 'logos:streamlit',
  gradio: 'logos:gradio-icon',
  mqtt: mono('mqtt', '#660066', '#c65bc6'),
  jwt: { from: 'logos:jwt-icon', dark: { '#fff': PAPER, '#000': PAPER } },

  pytorch: 'logos:pytorch-icon',
  tensorflow: 'logos:tensorflow',
  keras: 'devicon:keras/keras-original',
  scikitlearn: { from: 'devicon:scikitlearn/scikitlearn-original', dark: { '#010101': PAPER, '#000': PAPER } },
  huggingface: 'devicon:huggingface/huggingface-original',
  langchain: { from: 'lobehub:langchain-color', onLight: { '#7fc8ff': '#1c3c3c' }, dark: {} },
  langgraph: { from: 'lobehub:langgraph-color', dark: { '#fff': '#1c3c3c', '#1c3c3c': '#a8dcdc' } },
  opencv: { from: 'logos:opencv', add: INK, dark: { [INK]: PAPER } },
  claude: 'logos:claude-icon',
  gemini: 'lobehub:gemini-color',
  openai: { from: 'logos:openai-icon', add: INK, dark: { [INK]: PAPER } },
  mistral: 'lobehub:mistral-color',
  ollama: mono('ollama', INK, PAPER),
  bedrock: 'lobehub:bedrock-color',

  pandas: { from: 'devicon:pandas/pandas-original', dark: { '#130754': PAPER } },
  numpy: 'logos:numpy',
  scipy: mono('scipy', '#0054a6', '#8caae6'),
  matplotlib: 'devicon:matplotlib/matplotlib-original',
  seaborn: 'devicon:seaborn/seaborn-original',
  faiss: 'lobehub:meta-color',
  qdrant: 'logos:qdrant-icon',
  postgresql: 'logos:postgresql',
  sqlite: { from: 'devicon:sqlite/sqlite-original', dark: { '#003b57': '#7fc3ea' } },
  duckdb: 'logos:duckdb-icon',
  mongodb: 'devicon:mongodb/mongodb-original',
  clickhouse: mono('clickhouse', '#8a7400', '#ffcc01'),
  redis: 'logos:redis',
  sqlalchemy: mono('sqlalchemy', '#d71f00', '#ff5a3c'),
  pydantic: 'logos:pydantic-icon',

  git: 'logos:git-icon',
  github: { from: 'logos:github-icon', dark: { '#161614': PAPER } },
  jupyter: { from: 'devicon:jupyter/jupyter-original', dark: { '#767677': '#b9b0aa', '#989798': '#b9b0aa', '#6f7070': '#b9b0aa', '#4e4e4e': PAPER } },
  anaconda: 'devicon:anaconda/anaconda-original',
  pytest: 'devicon:pytest/pytest-original',
  playwright: 'logos:playwright',
  matlab: 'devicon:matlab/matlab-original',
  arduino: 'devicon:arduino/arduino-original',

  docker: 'logos:docker-icon',
  kubernetes: 'logos:kubernetes',
  argocd: 'logos:argo-icon',
  render: mono('render', INK, PAPER),
  vercel: mono('vercel', INK, PAPER),
  lambda: 'logos:aws-lambda',
  stepfunctions: 'logos:aws-step-functions',
  s3: 'logos:aws-s3',
  dynamodb: 'logos:aws-dynamodb',
  prometheus: 'logos:prometheus',
  grafana: 'logos:grafana',
};

async function source(ref) {
  const [set, name] = ref.split(':');
  if (set === 'si') {
    const icon = Object.values(simple).find((i) => i?.slug === name);
    if (!icon) throw new Error(`simple-icons has no ${name}`);
    return icon.svg.replace('<svg ', '<svg fill="currentColor" ');
  }
  if (set === 'logos') {
    const icon = logos.icons[name];
    if (!icon) throw new Error(`logos has no ${name}`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.width ?? 256} ${icon.height ?? 256}">${icon.body}</svg>`;
  }
  const file = set === 'devicon' ? `devicon/icons/${name}.svg` : `@lobehub/icons-static-svg/icons/${name}.svg`;
  return readFile(path.join(modules, file), 'utf8');
}

/** All pairs at once, so two colours can trade places. */
const swap = (svg, pairs) => svg.replaceAll(/#[0-9a-f]{3,6}/gi, (c) => pairs[c.toLowerCase()] ?? c);
const small = (svg) => optimize(svg, { multipass: true, floatPrecision: 2, plugins: ['preset-default', 'removeDimensions'] }).data;

await mkdir(out, { recursive: true });
let total = 0;
const themed = [];
for (const [name, entry] of Object.entries(icons)) {
  const icon = typeof entry === 'string' ? { from: entry } : entry;
  let svg = await source(icon.from);
  if (icon.add) svg = svg.replace('<svg ', `<svg fill="${icon.add}" `);
  const files = { [name]: icon.light ? svg.replace('currentColor', icon.light) : svg };
  if (icon.light) files[`${name}-dark`] = svg.replace('currentColor', icon.dark);
  else if (icon.darkFrom) files[`${name}-dark`] = await source(icon.darkFrom);
  else if (icon.dark) files[`${name}-dark`] = swap(small(svg), icon.dark);
  if (icon.onLight) files[name] = swap(small(svg), icon.onLight);
  if (files[`${name}-dark`]) themed.push(name);
  for (const [file, text] of Object.entries(files)) {
    const data = small(text);
    total += data.length;
    await writeFile(new URL(`${file}.svg`, out), data);
  }
}
console.log(`${Object.keys(icons).length} logos, ${(total / 1024).toFixed(0)} KB`);
console.log('with a dark version:', themed.join(' '));
