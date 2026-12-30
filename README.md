# aritra-portfolio

Personal engineering portfolio of **Aritra Sarkar**, AI & Backend Engineer, IIT Kharagpur.

A cinematic portfolio in two themes, with full technical case studies for eight projects. The home page
opens on a live 3D environment that separates into four disciplines as the visitor scrolls, and the
lead projects each carry a 3D illustration of how they work. Built with React, Vite, TypeScript,
Tailwind CSS, Three.js, GSAP and Motion. No backend, no tracking, no runtime data fetching.

**Live:** https://aritra-sarkar-portfolio.onrender.com/

---

## Content accuracy

The content of this site is treated as data with provenance, not copy.

- Every experience entry, date and job title is transcribed from the CV in `public/resume.pdf`,
  except the current role, which post-dates that CV and is marked as such in
  `src/data/experience.ts`.
- Every project metric was read out of the repository it describes. Each case study carries a
  `metricsVerified` field recording exactly where the number came from, and a `limitations` list
  recording what the repository does **not** demonstrate.
- Where a source conflicts with another, the conflict is stated in the data file rather than
  resolved silently. See the F1 case study's limitations.
- No project claims users, customers, revenue, production traffic or business impact.
- Screenshots are cropped from the project repositories and captioned with what they show, including
  when the data is synthetic. Code excerpts are verbatim and link to the file they came from.
- The 3D scenes are illustrations of each project's documented pipeline. Each has a sentence saying what it shows,
  and none stands in for a screenshot or a measurement.
- Before and after charts exist only where a repository records both measurements.

If you fork this, replace the files in `src/data/`, where all content lives.

---

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | React 19 | Component model, mature ecosystem |
| Build | Vite 8 | Fast builds, first-class TS, simple static output |
| Language | TypeScript 7 (strict) | Content is typed, so a malformed case study fails the build |
| Styling | Tailwind CSS 4 | Design tokens in CSS variables, theming without a runtime |
| 3D | Three.js | Procedural scenes with no model or texture downloads, loaded on demand |
| Scroll story | GSAP ScrollTrigger | Scrubs the 3D stage; loaded with it, never in the first request |
| Interface motion | Motion (framer-motion) | Reveals and small transitions, loaded through `LazyMotion` |
| Icons | lucide-react | Tree-shaken SVG icons |
| Routing | React Router 7 | Routed case-study pages with a shared shell |

The first load is roughly 180 kB of gzipped JS (React, Motion, app). The 3D layer adds about 200 kB
gzipped, fetched only after the page is idle and only on devices that will use it. Case studies, the 404
page and the cursor load separately.

---

## The 3D layer

| File | Role |
|---|---|
| `src/lib/live3d.ts` | One switch for all 3D: off without WebGL, with reduced motion, with data saver, or if frames stay too slow |
| `src/three/kit.ts` | Glass, links, packets and glows shared by every scene. The glass is one small shader with its own studio lights, so it needs no environment map |
| `src/three/look.ts` | How each theme lights the scenes. Scenes name colour roles, never colours |
| `src/three/world.ts` | The hero environment and its separation into four groups |
| `src/three/stage.ts` | Connects scroll position to the hero environment |
| `src/three/scenes/` | The four capability scenes and six project scenes |
| `src/three/deck.ts` | Draws all ten small scenes with one WebGL context, taking turns |
| `src/three/loop.ts` | The only 3D loop, and the quality control described below |

**Quality control.** Before the hero appears, `loop.start()` times a few real frames on the graphics card
and picks the highest of five levels that fits the budget. Levels differ in resolution, edge smoothing and
particle count, never in what the scene shows. While running, quality drops when frames fall below 55 a
second. It rises one step at a time, only when nothing is moving and a new measurement shows there is room.
Rises that fail become rarer and stop after three, so quality cannot flicker.

When 3D is off, every scene shows a still from `public/scenes/dark/` or `light/`. After changing a scene, regenerate
them with `scripts/posters.mjs`; the file explains how.

GSAP is used under its [standard no-charge license](https://gsap.com/standard-license).

---

## Project structure

```
aritra-portfolio/
├── public/
│   ├── favicon.svg            # monogram mark
│   ├── images/                # project screenshots, WebP at two widths
│   ├── scenes/                # stills of the 3D scenes
│   ├── og-image.png           # 1200×630 social preview
│   ├── resume.pdf             # downloadable CV
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/fonts/          # self-hosted font subsets and their licences
│   ├── components/
│   │   ├── Stage, SceneView   # the hero's 3D stage, and one small 3D scene
│   │   ├── InferenceField     # 404 page canvas
│   │   ├── SignalThread       # scroll-linked line that joins the sections
│   │   ├── Reveal, SplitText  # the only two entrance animations
│   │   ├── Cursor, Edge       # the ring around the cursor, and the light along a card's edges
│   │   ├── ProjectCard, SignalPath, StatusBadge, CountUp
│   │   └── ArchitectureDiagram, Comparison, CodeExcerpt, ProjectImage
│   ├── sections/              # Hero, Capabilities, Projects, About, Experience, Expertise,
│   │                          # Approach, GithubActivity, Achievements, Contact
│   ├── pages/                 # HomePage, ProjectPage (case study), NotFoundPage (404)
│   ├── data/                  # ALL CONTENT LIVES HERE
│   │   ├── profile.ts         # identity, contact, philosophy
│   │   ├── experience.ts      # roles, dates, verification notes
│   │   ├── projects.ts        # case studies, metrics, limitations
│   │   ├── capabilities.ts    # the four cards after the hero
│   │   ├── expertise.ts       # capability groups, engineering approach
│   │   ├── achievements.ts    # CV-transcribed achievements
│   │   └── github.ts          # repository highlights
│   ├── three/                 # the 3D layer, described above
│   ├── hooks/                 # media queries, scroll position, section tracking
│   ├── lib/                   # pointer effects, themes, motion timing, view transitions, helpers
│   ├── styles/index.css       # design tokens, themes, utilities
│   ├── App.tsx                # shell + routes
│   └── main.tsx               # entry
├── .github/workflows/         # ci.yml, deploy-pages.yml
├── index.html                 # SEO, Open Graph, JSON-LD
├── render.yaml                # Render static site + SPA rewrite
└── vite.config.ts
```

---

## Running locally

Requires Node 20 or newer.

```bash
git clone https://github.com/ari2612sarkar/aritra-portfolio.git
```

```bash
cd aritra-portfolio && npm install
```

```bash
npm run dev
```

The dev server prints a local URL (Vite defaults to `http://localhost:5173`).

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Type check, then production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type check only, no emit |

---

## Deployment

### Render (primary)

The repository contains `render.yaml`, so Render can provision the service from the blueprint.

1. In the Render dashboard choose **New → Blueprint** and select this repository, or **New →
   Static Site** and point it at the repository.
2. If configuring manually rather than from the blueprint:
   - **Build command:** `npm ci && npm run build`
   - **Publish directory:** `dist`
3. Leave auto-deploy enabled so every push to `main` redeploys.

The blueprint also adds a rewrite from `/*` to `/index.html`. This is required: without it a direct
request to a client-side route such as `/projects/tenderlens` returns 404 instead of loading the
app.

### GitHub Pages (secondary)

`.github/workflows/deploy-pages.yml` builds and publishes to Pages on every push to `main`. Enable
it once under **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Two differences from Render are handled in the workflow:

- Pages serves the site from `/aritra-portfolio/`, so the workflow builds with
  `VITE_BASE_PATH=/aritra-portfolio/`. `vite.config.ts` reads that variable and React Router
  derives its `basename` from `import.meta.env.BASE_URL`, so both deployments share one codebase.
- Pages has no rewrite rule, so the workflow copies `dist/index.html` to `dist/404.html`. Pages
  serves that file for unknown paths and the SPA router takes over, which makes deep links work.

---

## Design system

Two themes share one structure: pitch black lit in red and orange (the default), and ivory with green.
Their tokens sit side by side in `src/styles/index.css`, and the matching 3D lighting in
`src/three/look.ts`. `src/lib/theme.ts` switches both in the same frame.

Type tokens live in the `@theme` block of `src/styles/index.css`. Text uses one scale: label 12 px, meta 13,
small 15, body 16 to 17, prose 17 to 18, lead 17 to 19, then four heading steps. Paragraphs are held to
two reading measures, so nothing spans the full page.

Motion follows three rules: it plays once, it moves only `transform` and `opacity`, and it never holds
text back. The hero copy is legible from its first frame, and each element reveals on its own position.

### Cursor and hover

`src/lib/pointer.ts` runs the ring, the glow behind the page, card tilt, edge light and the pull of the
main buttons from one listener and one frame callback, which stops when everything has settled. It writes
transforms and opacity only. The dot in the middle is a real system cursor image, so it never lags, and code keeps the
text cursor. Touch devices, reduced motion and forced colours keep the normal cursor and download none of it.

## Accessibility and performance

- Semantic landmarks, a skip link, one `h1` per page, and a name on every icon-only control.
- Visible focus on every interactive element. The mobile menu makes the page behind it inert, closes on
  Escape and returns focus.
- Text contrast is at least 4.5:1 in both themes.
- Under `prefers-reduced-motion` content is present without waiting for scroll, counters show their
  final value, view transitions are skipped and every 3D scene is a still image.
- 3D scenes stop when they are off screen or the tab is hidden, and draw at half rate when nobody is
  touching the page on phones and slower machines.
- Fonts are self-hosted with a metric-matched fallback, and images have fixed dimensions, so nothing
  shifts while loading.
- Back and forward restore the previous scroll position.

---

## Licence

Source code is available for reference. The written content, CV and personal data are not licensed
for reuse.
