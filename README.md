# Page Replacement Algorithm Simulator

Memory Lab is a React application for an Operating Systems final project. It shows how FIFO, LRU, and Optimal respond to the same sequence of virtual-memory page requests.

## Run locally

Open `index.html` directly in a modern browser. The generated files in `assets/` include React, styles, and icons. Keep that folder next to `index.html` for offline use.

Use Node.js 20 or newer to work on the source.

```sh
npm ci
npm run dev
```

Open the local URL printed by the dev server. Reload the browser after editing source files. Use `npm run build` to regenerate the offline assets and `npm test` to run the automated tests.

## Deploy

**GitHub Pages.** Push `index.html` and the built `assets/` directory with the project and choose the containing branch’s root as the Pages source. Asset URLs are relative, and navigation uses URL fragments so each section works under a repository subpath.

**Vercel.** Import the repository with its root as the Vercel project directory. The checked-in `vercel.json` runs `npm run build:vercel` and publishes `dist/`, which contains the HTML entry point and bundled assets. Deploy a commit that includes `vercel.json`.

## Features

- Dashboard with the latest run and comparison, calculated from saved results.
- Custom sequences, five presets, configurable random generation, and 1–10 simulated RAM frames.
- Step-by-step playback with synchronized totals, memory frames, eviction explanations, and scrollable frame tables. Long tables display 48 requests at a time. Select any column heading to jump to that step.
- Comparison tables with shared ranks, four SVG charts, and fault totals across 1–10 frames.
- Customizable Belady’s Anomaly experiment for FIFO, LRU, and Optimal.
- Searchable history with replay, deletion, CSV export, and browser-local storage. A playback run is saved when it first reaches its final step. Running a comparison explicitly saves it immediately. The built-in preview and anomaly experiment are available for exploration.
- Virtual-memory glossary, algorithm examples, editable academic details, collapsible navigation, and light and dark themes.

## Algorithm logic

- **FIFO** queues physical frame slots in the order pages are loaded. Hits leave that order intact.
- **LRU** records the last access to each resident page, including hits, and evicts the least recently accessed page.
- **Optimal** precomputes each page’s next use. It evicts the page needed farthest in the future, treating a page with no future use as farthest. Ties use the lowest physical frame index. Optimal is a theoretical benchmark because it requires the full reference string in advance.

The engine keeps each step’s before and after states in separate arrays. Loading into an empty frame counts as a fault. A replacement is counted only when a resident page is evicted. Hit rate and fault rate use the number of requests processed at the current step as their denominator. The simulator reports efficiency as hit rate.

## Automated test results

`npm test` passed all 13 tests. The required benchmark results are shown below. Values are page faults followed by page hits.

| Reference string | Frames | FIFO | LRU | Optimal |
| --- | ---: | --- | --- | --- |
| Standard benchmark | 3 | 10 / 3 | 9 / 4 | 7 / 6 |
| Basic FIFO | 3 | 5 / 1 | — | — |
| Belady’s Anomaly | 3 | 9 / 3 | — | — |
| Belady’s Anomaly | 4 | 10 / 2 | — | — |
| Repeated pages | 3 | 1 / 4 | 1 / 4 | 1 / 4 |
| All unique pages | 3 | 5 / 0 | 5 / 0 | 5 / 0 |

Additional tests cover independent frame snapshots, LRU hit updates, Optimal tie-breaking, long reference strings, invalid input, rank ties, CSV output, and unavailable or corrupted storage.

## Project layout

- `index.html` and `assets/` contain the runnable static build.
- `src/main.jsx` handles navigation, theme, and shared state. The other JSX files define the individual views and visualizations.
- `src/algorithms.js` contains the simulation engine and input validation.
- `src/data.js` contains presets and educational text.
- `src/storage.js` handles history persistence and CSV export.
- `src/styles.css` contains the themes and responsive layouts.
- `scripts/build.mjs` bundles the React application with esbuild.
- `tests/algorithms.test.js` contains the Node test suite.

Browser storage is local to the site or file. Its availability and behavior for a `file:` URL depend on the browser. The app keeps simulation history in memory if saving is unavailable. Random generation accepts lengths from 1 to 5,000, and manual page numbers must be within JavaScript’s safe integer range.
