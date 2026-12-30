# SOT Pathfinders — Family Portal (standalone)

The parent & new-student side of SOT Pathfinders: browse trained senior students, book
30-minute video calls, and chat through an AI-Guardian screen. Frontend-only prototype with
mock data — no backend.

This is a **standalone Vite + React** build of the portal that also lives inside the LMS.
The portal source here is byte-identical to the LMS copy; only the thin app shell
(`index.html`, `main.jsx`, `App.jsx`, config) is added around it.

## Run it

```bash
npm install
npm run dev
```

Then open **http://localhost:3010/** — `/` redirects to `/pathfinders`.

| Script | Does |
| --- | --- |
| `npm run dev` | Start the dev server on port 3010 (hot reload) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build on port 3010 |

## How it's wired

- **Stack:** React 19 · Vite 6 · React Router 7 · Tailwind 4 (via PostCSS) · GSAP + Lenis +
  `@paper-design/shaders-react` for motion/atmosphere · `lucide-react` icons. Plain JSX (no TypeScript),
  matching the LMS.
- **Mount:** `App.jsx` mounts the portal under `/pathfinders/*` and redirects the root to it.
  The portal's internal links are absolute under `/pathfinders`, mirroring how it mounts inside
  the LMS — so the copied code needs no path rewrites.
- **Styles:** `index.css` loads Tailwind first; `pathfinders.css` (imported by `PathfindersApp.jsx`)
  layers the scoped `.pf-*` design system on top. Fonts (Bricolage Grotesque, Instrument Serif, Inter)
  are loaded in `index.html`.

## Layout

```
.                      ← app shell (added for standalone)
├── index.html         entry + fonts
├── main.jsx           React root
├── App.jsx            router + /pathfinders mount
├── index.css          Tailwind + a shared utility
├── vite.config.js
├── postcss.config.js
├── package.json
│
├── PathfindersApp.jsx ← portal module (copied from the LMS, unchanged)
├── Landing.jsx        marketing + program explainer
├── Discover.jsx       browse / filter seniors
├── Sessions.jsx       upcoming & past calls
├── ChatPanel.jsx      AI-Guardian-screened chat
├── BookingModal.jsx   profile + slot picker
├── PortalLayout.jsx   shared header / nav / footer / drawer
├── ui.jsx             primitives (Button, Avatar, Chip, Meter, PageHeader…)
├── state.jsx          local context + reducer
├── data.js            mock seniors / sessions / guardian patterns
├── Marquee.jsx
├── pathfinders.css    scoped .pf-* design system
└── motion/            gsap.js · reveal.jsx · smooth-scroll.js
```

`HeroScene.jsx` and `useLenis.js` are unused legacy files from an earlier iteration — nothing
imports them, so they are not bundled. Safe to delete.

## Keeping it in sync

The portal files (everything except the app shell listed above) are a copy of the LMS source
at `LMS/frontend/src/pathfinders/`. Re-copying from there overwrites only those files and leaves
the shell and config intact.
