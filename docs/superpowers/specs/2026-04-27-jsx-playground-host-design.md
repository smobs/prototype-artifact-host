# JSX Playground Host — Design

**Date:** 2026-04-27
**Status:** Approved

## Problem

Host a collection of small JSX experiments. Drop a `.jsx` file into a folder and have it
appear on the site — listed in navigation, reachable at its own route, rendered in
isolation. The site should run locally during development with instant pickup of new
files, and build to a static bundle that can be deployed anywhere.

## Contract

- Each playground is **one `.jsx` file** in `projects/`.
- The file **default-exports a single React component function**.
- The **filename** is the source of truth for the slug, route, and nav label
  (`live-clock.jsx` → slug `live-clock`, route `/#/live-clock`, label "Live Clock").
- A playground may co-locate a `.css` file with the same basename
  (`live-clock.css`); when present, its contents are injected into the project's
  shadow root.
- No metadata exports, no JSDoc parsing — strict single-export contract.

## Tech stack

- **Vite** SPA with the React plugin (JSX only, no TS).
- **React 18+** (`createRoot`).
- **react-router-dom** with `HashRouter` — hash routing for static-host portability.
- Plain CSS for host chrome.
- No CSS framework, no state library, no backend.

## Repository layout

```
opus-playground/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx              # React entry; mounts <App />
│   ├── App.jsx               # HashRouter + nav chrome + routes
│   ├── ProjectFrame.jsx      # Shadow-DOM mount + ErrorBoundary wrapper
│   ├── ErrorBoundary.jsx     # Catches project errors; shows fallback
│   ├── projects.js           # Discovery via import.meta.glob
│   └── chrome.css            # Styling for the host (nav, layout)
└── projects/
    ├── live-clock.jsx
    └── …
```

## Discovery

`src/projects.js` uses `import.meta.glob` to enumerate `projects/*.jsx` lazily,
then builds an array `{ slug, label, loader }[]` sorted alphabetically by label.

```js
const modules = import.meta.glob('../projects/*.jsx');
const styleModules = import.meta.glob('../projects/*.css', {
  query: '?inline',
  import: 'default',
});

export const projects = Object.entries(modules)
  .map(([path, loader]) => {
    const filename = path.split('/').pop().replace(/\.jsx$/, '');
    const slug = filename.toLowerCase();
    const label = filename
      .split(/[-_]/)
      .map(w => w[0].toUpperCase() + w.slice(1))
      .join(' ');
    const styleKey = `../projects/${filename}.css`;
    const styleLoader = styleModules[styleKey];
    return { slug, label, loader, styleLoader };
  })
  .sort((a, b) => a.label.localeCompare(b.label));
```

Vite re-evaluates `import.meta.glob` on filesystem changes, so dropping a new
file into `projects/` is enough — no manual registration.

## Routing

- Top-level component is `<HashRouter>`.
- `<App>` renders a two-pane layout: a sidebar listing all projects, and an
  outlet on the right.
- Routes:
  - `/#/` → landing page (title + project list).
  - `/#/<slug>` → `<ProjectFrame project={p} />` for matching slug.
  - `*` → 404-style "Unknown project" panel.

## ProjectFrame — shadow DOM + error boundary

`ProjectFrame` is responsible for isolation. For each project:

1. Wrap content in an `ErrorBoundary` so a crashing project shows a fallback
   instead of taking down navigation.
2. Render a host `<div>` whose `attachShadow({ mode: 'open' })` is created in a
   layout effect.
3. If a co-located CSS module exists, append a `<style>` element with that CSS
   into the shadow root before mounting React.
4. Use `React.lazy(loader)` to fetch the project component asynchronously.
5. Mount the resolved component into the shadow root with a separate
   `createRoot` call so the project gets its own React tree inside its own DOM
   subtree.
6. On unmount (route change), call `root.unmount()` and clear the shadow root.

A single shared React instance is used (no iframes), but each project lives
in its own root inside a shadow tree. CSS leakage and DOM-level interference
between projects are prevented by the shadow boundary.

## Error handling

- Render-time errors in a project: caught by `ErrorBoundary`, replaced with a
  small panel ("This playground crashed.") containing the error message and a
  "reset" button that forces a re-render.
- Module load failures (network, syntax error in the file): the lazy-import
  promise rejects; Suspense boundary above the project displays a "Failed to
  load" panel.
- No global error reporting; console.error is sufficient for a sandbox.

## Local dev vs deploy

- `npm run dev` — Vite dev server with HMR. New `.jsx` files in `projects/`
  appear without a restart.
- `npm run build` — Vite production build to `dist/`.
- `npm run preview` — preview the built bundle.
- Hash routing means `dist/` is portable to GitHub Pages, Netlify, S3, or
  served from `file://` with no extra config.

## Testing

A single smoke test is enough for the initial cut:

- App boots without crashing.
- Sidebar lists at least one project (we'll ship with a sample).
- Visiting the project's route renders something inside the shadow root.

Use Vitest + Testing Library; keep the surface small.

## Out of scope

- TSX support.
- Source-code viewer / syntax-highlighted source on the page.
- Per-project metadata beyond filename.
- Authentication, persistence, any backend.
- Deeper test coverage beyond the smoke test.
- A CI/deploy pipeline (this is a sandbox; the user can deploy how they like).

## Sample project

Ship one example file (`projects/live-clock.jsx`) that renders a clock,
plus a co-located `live-clock.css`, so the shadow-DOM CSS path is exercised
out of the box.
