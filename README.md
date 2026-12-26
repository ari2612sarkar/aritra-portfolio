# aritra-portfolio

Personal engineering portfolio of **Aritra Sarkar**, AI & Backend Engineer, IIT Kharagpur.

A dark-first, editorial portfolio with full technical case studies for seven projects. Built with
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
  resolved silently. See the `titleNote` field on the Headline entry and the F1 case study's
  limitations.
- No project claims users, customers, revenue, production traffic or business impact.

If you fork this, replace the files in `src/data/`, where all content lives.

---

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | React 19 | Component model, mature ecosystem |
| Build | Vite 8 | Fast builds, first-class TS, simple static output |
| Language | TypeScript 7 (strict) | Content is typed, so a malformed case study fails the build |
| Styling | Tailwind CSS 4 | Design tokens in CSS variables, theming without a runtime |
| Motion | Motion (framer-motion) | Scroll reveals, layout transitions, reduced-motion support |
| Icons | lucide-react | Tree-shaken SVG icons |
| Routing | React Router 7 | Routed case-study pages with a shared shell |

Total production JS is roughly 173 kB gzipped across three chunks (React, Motion, app).

---

## Project structure

```
aritra-portfolio/
├── public/
│   ├── favicon.svg            # monogram mark
│   ├── og-image.png           # 1200×630 social preview
│   ├── resume.pdf             # downloadable CV
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/            # Nav, Footer, Section, Button, Tag, ProjectCard,
│   │                          # SignalLattice (hero canvas), BrandIcons, Reveal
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
│   ├── hooks/                 # useTheme, useReducedMotion, useScrollSpy
│   ├── lib/                   # motion variants, class and asset helpers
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

## Accessibility and performance

- Semantic landmarks, a skip link, one `h1` per page, and `aria-label` on every icon-only control.
- Visible focus rings on all interactive elements.
- `prefers-reduced-motion` is respected globally in CSS and in the hero canvas, which renders a
  single static frame instead of animating.
- The hero canvas caps device pixel ratio at 2, scales node count to viewport area with a hard cap,
  and pauses its animation loop when scrolled out of view or when the tab is hidden.
- Verified with no console errors and no horizontal overflow at 1440, 1366, 834 and 390 px.

---

## Licence

Source code is available for reference. The written content, CV and personal data are not licensed
for reuse.
