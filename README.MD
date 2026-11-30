# Portfolio David

Portfolio site: Vite + GSAP (ScrollTrigger, SplitText, Flip) + Lenis smooth scroll + Three.js (3D logo in the hero).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the build locally |
| `npm test` | Unit tests (Vitest) |
| `npm run check` | Browser checks on the build (Playwright + system Chrome): pin, 3D, filter, tabs, carousel, menu, cookie, reduced motion, no-WebGL. Run `npm run build` first |
| `npm run shots` | Screenshots at 1440 and 390 px in `reference/shots/` |

## Structure

```
index.html            page shell; markers like <!--CARDS--> are filled at build time (vite.config.js)
public/               fonts, favicon, placeholder image
src/data/             projects.js, services.js, testimonials.js  <- edit content here
src/styles/           tokens.css (colors, type scale, spacing) + one file per section
src/js/lib/           pure helpers (filter, card rendering, scroll maths) - covered by tests
src/js/hero/          scroll story (pin + scrub), 3D scene, monogram geometry
src/js/sections/      work (filter), services (tabs), testimonials (carousel), footer
tests/                Vitest
reference/            original site used as a reference (git-ignored)
```

## Editing content

- **Projects:** `src/data/projects.js`. Categories are `websites`, `apps`, `dashboards`. Change `media` to `{ type: 'video', src: '/your.mp4' }` for a hover preview video. Counts in the filter update automatically.
- **Services:** `src/data/services.js` (tabs and panels are generated from it).
- **Testimonials:** `src/data/testimonials.js`. The carousel adapts to the number of items.
- **Contact links:** `src/js/lib/contact.js` for the helpers; the links in `index.html` are plain URLs.

## Still placeholder

Project titles, images and descriptions; testimonials; the About text; city and e-mail (not shown yet).

## Motion rules

- Hidden-until-animated states exist only under `html.js-motion`, which an inline script sets when `prefers-reduced-motion: no-preference`. If JS fails, `js-failed` shows everything after 4 s.
- With reduced motion: no pin, no scrub, no marquee, static logo instead of 3D.
- Three.js loads on demand (`dist/assets/scene-*.js`). Without WebGL the hero falls back to a static logo.
