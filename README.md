# Piclush

Marketing site for **Piclush Media Agency** — a full-service media agency (performance marketing, web development, creator management) based in Nagpur, serving Pan-India.

Single-page site built with **Vite + React 19**, featuring a WebGL hero ("living wordmark"): a 3D glass `.piclush` lockup that cascades in letter-by-letter out of a glowing pink dot, built with React Three Fiber, drei, and postprocessing bloom.

## Tech stack

- Vite 8 + React 19 (SPA)
- React Three Fiber + `@react-three/drei` + `@react-three/postprocessing` (Three.js)
- Tailwind CSS 4

## Development

```bash
npm install       # install dependencies
npm run dev       # start the dev server
npm run build     # production build to dist/
npm run preview   # preview the production build
```

## Project layout

- `src/components/Scene.jsx` — full page (nav, hero, sections, footer)
- `src/components/HeroScene.jsx` — the 3D "living wordmark" hero (lazy-loaded, client-only)
- `src/assets/` — work-card images, hero background, bundled Text3D font JSON
- `scripts/convert-font.mjs` — regenerate the wordmark's typeface JSON from a TTF
