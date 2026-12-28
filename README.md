# aritra-portfolio

Personal engineering portfolio of **Aritra Sarkar**, AI & Backend Engineer, IIT Kharagpur.

A dark-first, editorial portfolio with full technical case studies for eight projects. Built with
React, Vite, TypeScript, Tailwind CSS and Motion. No backend, no tracking, no runtime data fetching.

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
| Motion | Motion (framer-motion) | Scroll reveals and scroll-linked values, loaded through `LazyMotion` |
| Icons | lucide-react | Tree-shaken SVG icons |
| Routing | React Router 7 | Routed case-study pages with a shared shell |

Total production JS is roughly 182 kB gzipped across three chunks (React, Motion, app).

---

## Project structure

```
aritra-portfolio/
├── public/
│   ├── favicon.svg            # monogram mark
│   ├── images/                # project screenshots, WebP at two widths
│   ├── og-image.png           # 1200×630 social preview
│   ├── resume.pdf             # downloadable CV
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/fonts/          # self-hosted font subsets and their licences
│   ├── components/
│   │   ├── InferenceField     # hero canvas
│   │   ├── SignalThread       # scroll-linked line that joins the sections
│   │   ├── Reveal, SplitText  # the only two entrance animations
│   │   ├── ProjectCard, SignalPath, StatusBadge, CountUp
│   │   └── ArchitectureDiagram, Comparison, CodeExcerpt, ProjectImage
│   ├── sections/              # Hero, About, Experience, Projects, Expertise,
│   │                          # Approach, GithubActivity, Achievements, Contact
│   ├── pages/                 # HomePage, ProjectPage (case study), NotFoundPage (404)
│   ├── data/                  # ALL CONTENT LIVES HERE
│   │   ├── profile.ts         # identity, contact, philosophy
│   │   ├── experience.ts      # roles, dates, verification notes
│   │   ├── projects.ts        # case studies, metrics, limitations
│   │   ├── expertise.ts       # capability groups, engineering approach
│   │   ├── achievements.ts    # CV-transcribed achievements
│   │   └── github.ts          # repository highlights
│   ├── hooks/                 # useTheme, useReducedMotion, useScrollSpy, useRouteScroll
│   ├── lib/                   # motion timing, view transitions, highlighter, helpers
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

Tokens live in the `@theme` block of `src/styles/index.css`. Text uses one scale: label 12 px, meta 13,
small 15, body 16 to 17, prose 17 to 18, lead 17 to 19, then four heading steps. Paragraphs are held to
two reading measures, so nothing spans the full page.

Motion follows three rules: it plays once, it moves only `transform` and `opacity`, and it never holds
text back. The hero copy is legible from its first frame, and each element reveals on its own position.

## Accessibility and performance

- Semantic landmarks, a skip link, one `h1` per page, and a name on every icon-only control.
- Visible focus on every interactive element. The mobile menu makes the page behind it inert, closes on
  Escape and returns focus.
- Text contrast is at least 4.5:1 in both themes.
- Under `prefers-reduced-motion` content is present without waiting for scroll, counters show their
  final value, view transitions are skipped and the hero canvas draws one still frame.
- The hero canvas blits a pre-rendered lattice and redraws only what is active. It stops when it is off
  screen or the tab is hidden, and drops to 30 fps on touch devices or when a frame is slow to draw.
- Fonts are self-hosted with a metric-matched fallback, and images have fixed dimensions, so nothing
  shifts while loading.
- Back and forward restore the previous scroll position.

---

## Licence

Source code is available for reference. The written content, CV and personal data are not licensed
for reuse.
