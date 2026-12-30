# aritra-portfolio

Personal engineering portfolio of **Aritra Sarkar**, AI & Backend Engineer, IIT Kharagpur.

A cinematic portfolio in two themes, with full technical case studies for eight projects. The home page
runs over one field of light points that changes shape with each section, and every project carries a
drawing of its own that shows how it works. Built with React, Vite, TypeScript, Tailwind CSS, GSAP,
Motion, Lenis and plain WebGL. No backend, no tracking, no runtime data fetching.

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
- The project drawings illustrate each project's documented pipeline. Each has a sentence saying what it
  shows, and none stands in for a screenshot or a measurement.
- A skill never states a level. Where it was used is looked up in the stack lists of `projects.ts`,
  `research.ts` and `experience.ts`, and is left out when none names it.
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
| Background and drawings | WebGL 2 and Canvas 2D, no library | One draw call of points and some line drawings need no scene graph |
| Scroll-linked motion | GSAP ScrollTrigger | Everything tied to the scroll position; loaded when the page is idle |
| Wheel smoothing | Lenis | Smooths a mouse wheel over native scrolling; touch and keyboard are left alone |
| Interface motion | Motion (framer-motion) | Entrances and state changes, loaded through `LazyMotion` |
| Icons | lucide-react | Tree-shaken SVG icons |
| Routing | React Router 7 | Routed case-study pages with a shared shell |

The first load is roughly 180 kB of gzipped JS (React, Motion, app). Scroll motion, the background field and
the project drawings add about 72 kB, fetched after the page is idle and only on devices that will use
them. Case studies, the 404 page and the cursor load separately.

**Decisions on dependencies.** Each kind of animation has one owner, so no two libraries move the same
element. Three.js was removed: the field is one shader in `src/field/shaders.ts` and saves well over
100 kB. React Three Fiber was not added for the same reason. The logos are plain SVG files collected by a
script, so no icon package reaches the browser.

---

## Motion

| File | Role |
|---|---|
| `src/motion/scenes.ts` | All scroll-linked motion. Components ask for it with `data-` attributes, listed at the top of the file |
| `src/motion/scroll.ts` | Lenis, driven by GSAP's clock |
| `src/field/` | The background: `forms.ts` names the shapes, `shaders.ts` draws them, `mount.ts` decides which one a scroll position calls for |
| `src/field/loop.ts` | The only drawing loop, and the quality control described below |
| `src/instruments/` | One drawing per project, sharing the pen in `pen.ts` |
| `src/components/Reveal.tsx`, `SplitText.tsx` | Entrances that play once |
| `src/lib/pointer.ts` | Everything that follows the mouse |
| `src/lib/live3d.ts` | One switch for the live field: off without WebGL, with reduced motion, with data saver, or if frames stay too slow |

A section gets a shape with `form="ridge"` on `Section`. Nothing is pinned, and the page always scrolls at
the visitor's speed.

**Quality control.** Before the field appears, `loop.start()` times a few real frames on the graphics card
and picks the highest level that fits the budget. Levels differ in resolution and in the number of points.
While running, quality drops when frames fall below 55 a second. It rises one step at a time, only when
nothing is moving and a new measurement shows there is room. Rises that fail become rarer and stop after
three, so quality cannot flicker. The field stops while a solid section covers the screen.

When it is off, a still from `public/scenes/dark/` or `light/` takes its place. After changing a shape,
regenerate the stills with `scripts/stills.mjs`; the file explains how.

## Skills and logos

`src/data/skills.ts` lists the skills by category. Their logos are in `public/icons/`, collected by
`scripts/icons.mjs` from simple-icons and gilbarbara/logos (CC0), and devicon and lobehub/icons (MIT). Logos
that would disappear on black have a second file ending in `-dark`. The trademarks belong to their owners.
XGBoost has no official SVG logo, so it shows its initials. FAISS carries the mark of Meta, which makes
it, and Sentence Transformers that of Hugging Face, which maintains it.

## Research and academic projects

`src/data/research.ts` holds the Bachelor Thesis Project, shown as "Research & Academic Projects" after the
eight projects. An entry stays off the page until both `title` and `summary` are filled in; every other
field is optional. Its counts were read from the thesis repository, and the note above the entry says
from which files.

GSAP is used under its [standard no-charge license](https://gsap.com/standard-license).

---

## Project structure

```
aritra-portfolio/
├── public/
│   ├── favicon.svg            # monogram mark
│   ├── icons/                 # technology logos
│   ├── images/                # project screenshots, WebP at two widths
│   ├── scenes/                # stills of the background field
│   ├── og-image.png           # 1200×630 social preview
│   ├── resume.pdf             # downloadable CV
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/fonts/          # self-hosted font subsets and their licences
│   ├── components/
│   │   ├── Backdrop, Instrument  # the background field, and one project's drawing
│   │   ├── Choreography       # loads the scroll motion when the page is idle
│   │   ├── InferenceField     # 404 page canvas
│   │   ├── SignalThread       # scroll-linked line that joins the sections
│   │   ├── Reveal, SplitText, Ignite  # entrances, and a statement that lights up as it is read
│   │   ├── Cursor, Edge       # the ring around the cursor, and the light along a card's edges
│   │   ├── ProjectSpread, SkillBand, SignalPath, StatusBadge, CountUp
│   │   └── ArchitectureDiagram, Comparison, CodeExcerpt, ProjectImage
│   ├── sections/              # Hero, Capabilities, Projects, ResearchProjects, About, Experience, Expertise,
│   │                          # Approach, GithubActivity, Achievements, Contact
│   ├── pages/                 # HomePage, ProjectPage (case study), NotFoundPage (404)
│   ├── data/                  # ALL CONTENT LIVES HERE
│   │   ├── profile.ts         # identity, contact, philosophy
│   │   ├── experience.ts      # roles, dates, verification notes
│   │   ├── projects.ts        # case studies, metrics, limitations
│   │   ├── research.ts        # the thesis project, and where its numbers come from
│   │   ├── skills.ts          # technologies and their logos
│   │   ├── capabilities.ts    # the four cards after the hero
│   │   ├── expertise.ts       # capability groups, engineering approach
│   │   ├── achievements.ts    # CV-transcribed achievements
│   │   └── github.ts          # repository highlights
│   ├── field/, instruments/, motion/   # described above
│   ├── hooks/                 # media queries, scroll position, section tracking
│   ├── lib/                   # pointer effects, themes, motion timing, view transitions, helpers
│   ├── styles/index.css       # design tokens, themes, utilities
│   ├── App.tsx                # shell + routes
│   └── main.tsx               # entry
├── scripts/                   # regenerate the stills and the logos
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
Their tokens sit side by side in `src/styles/index.css`, and the matching colours of the
field in `src/field/engine.ts`. `src/lib/theme.ts` switches both in the same frame.

Type tokens live in the `@theme` block of `src/styles/index.css`. Text uses one scale: label 12 px, meta 13,
small 15, body 16 to 17, prose 17 to 18, lead 17 to 19, then four heading steps. Paragraphs are held to
two reading measures, so nothing spans the full page.

Motion follows three rules: an entrance plays once, it moves only `transform`, `opacity` and `clip-path`,
and it never holds the page still.

### Cursor and hover

`src/lib/pointer.ts` runs the ring, the glow behind the page, card tilt, edge light, the pull of the
main buttons and the rise of the logos from one listener and one frame callback, which stops when everything has settled. It writes
transforms and opacity only. The dot in the middle is a real system cursor image, so it never lags, and code keeps the
text cursor. Touch devices, reduced motion and forced colours keep the normal cursor and download none of it.

## Accessibility and performance

- Semantic landmarks, a skip link, one `h1` per page, and a name on every icon-only control.
- Visible focus on every interactive element. The mobile menu makes the page behind it inert, closes on
  Escape and returns focus.
- Text contrast is at least 4.5:1 in both themes.
- Under `prefers-reduced-motion` content is present without waiting for scroll, counters show their
  final value, view transitions are skipped, the field is a still image
  and each drawing shows one finished frame.
- Each skill category is one Tab stop with arrow keys inside, and every logo has a name and a description.
- Drawing stops off screen and in a hidden tab, and runs at half rate when nobody is touching the page
  on phones and slower machines.
- Fonts are self-hosted with a metric-matched fallback, and images have fixed dimensions, so nothing
  shifts while loading.
- Back and forward restore the previous scroll position.

---

## Licence

Source code is available for reference. The written content, CV and personal data are not licensed
for reuse.
