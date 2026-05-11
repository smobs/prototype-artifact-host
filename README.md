# prototype artifact host

A small Vite + React harness for serving standalone `.jsx` prototypes — the sort of single-file artifacts an LLM tends to produce when you ask it to knock something together. Rather than wiring each one into its own project, drop the file into `projects/` and it gets picked up and served alongside the others.

`src/projects.js` finds them via `import.meta.glob`; `src/App.jsx` hands each one its own route. A sibling `.css` file (say `live-clock.css` next to `live-clock.jsx`) is loaded inline and scoped to that prototype.

## Run

```sh
npm install
npm run dev
```

## Add a prototype

Save the artifact as `projects/Whatever.jsx`, default-exporting a React component. Add `projects/whatever.css` if it needs styles.
