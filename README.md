# SOT Pathfinders — Family Portal (standalone)

The parent & new-student side of SOT Pathfinders: browse trained senior students, book
30-minute video calls, and chat through an AI-Guardian screen. Frontend-only prototype with
mock data — no backend.

This is a **standalone Vite + React** build of the portal that also lives inside the LMS.
The portal here has been redesigned and is now **ahead of the LMS copy**; see "Keeping it in sync".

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

- **Stack:** React 19 · Vite 6 · React Router 7 · Tailwind 4 (via PostCSS) · GSAP + Lenis
  for motion · `lucide-react` icons. Plain JSX (no TypeScript),
  matching the LMS.
- **Mount:** `App.jsx` mounts the portal under `/pathfinders/*` and redirects the root to it.
  The portal's internal links are absolute under `/pathfinders`, mirroring how it mounts inside
  the LMS — so the copied code needs no path rewrites.
- **Styles:** `index.css` loads Tailwind first; `pathfinders.css` (imported by `PathfindersApp.jsx`)
  layers the scoped `.pf-*` design system on top. The fonts (Host Grotesk,
  and Manrope for the logo) are loaded in `index.html`.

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
├── PathfindersApp.jsx ← portal module (redesigned, ahead of the LMS)
├── Landing.jsx        marketing + program explainer
├── Discover.jsx       browse / filter seniors
├── Sessions.jsx       my calls: next, upcoming & past
├── ChatPanel.jsx      AI-Guardian-screened chat (side panel)
├── BookingModal.jsx   profile + slot picker
├── PortalLayout.jsx   page shell: fixed top bar with logo, talk button and menu / drawer
├── Portrait.jsx       illustrated portraits + real-photo support
├── photos/            real senior photos, named by id (see photos/README.md)
├── Dropdown.jsx       filter dropdown (wide screens)
├── FilterSheet.jsx    filter sheet (phones)
├── SuccessTick.jsx    animated tick after booking
├── Footer.jsx         footer band + wordmark
├── ui.jsx             primitives (Button, Stars, Online, Logo)
├── logo-mark.svg      logo symbol from Figma
├── slots.js           mock availability + date formatting
├── state.jsx          local context + reducer
├── data.js            mock seniors / sessions / guardian patterns
├── pathfinders.css    scoped .pf-* design system
└── motion/            gsap.js · reveal.jsx · smooth-scroll.js · use-dialog.js
```

## Keeping it in sync

The portal files started as a copy of `LMS/frontend/src/pathfinders/`, but the redesign lives only
here. Do **not** re-copy from the LMS: that would overwrite it. To bring the LMS up to date, copy the
portal files (including `photos/`) the other way and load both fonts in the LMS `index.html`.
