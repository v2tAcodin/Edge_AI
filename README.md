# Project Thai — Living Portfolio & 3D Engineering Showcase

Offline-first **Living Portfolio** and interactive 3D engineering showcase for Embedded Systems (ESP32-S3, FreeRTOS) and Edge AI / TinyML. Built as a zero-build static Progressive Web App (vanilla HTML, CSS, ES Modules, Three.js).

## Key Views

- **3D Cybernetic Skill Tree & Project Constellation** (`index.html#tree3d`) — Interactive Three.js skill graph with **Node Inspector** side card.
- **Projects Grid** (`index.html#grid`) — Filterable production showcase cards with **Project Deep-Dive HUD** (Architecture, UART Serial Console, C/C++ Source, Benchmarks).
- **Kỹ Sư Thai / CV 3.0** (`index.html#profile`) — **Skills Radar Matrix**, printable PDF CV, Markdown bio export.
- **Quick Notes** (`notes.html` & `Alt+N` drawer) — Offline-first scratchpad with Markdown/JSON export.
- **Admin Project Editor** (`Ctrl+Shift+E`) — Zero-backend local editor exporting updated `portfolio-data.js`.

## Run Locally

Because the app uses native ES modules and a Service Worker, serve it over a local HTTP server (do not open directly via `file://`):

```bash
# Using Python 3
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` (or `http://localhost:8080/notes.html`).

## Folder Map

```text
/
├── index.html                    # Main Living Portfolio PWA entry
├── notes.html                    # Standalone Quick Notes viewer
├── manifest.json                 # PWA Web App Manifest
├── sw.js                         # Service Worker (offline caching)
├── assets/
│   └── icons/                    # App icons (SVG)
├── css/
│   ├── base/                     # Reset, variables, shared layout & header
│   ├── components/               # Reusable UI (buttons, cards, nav, dock, modals, search, audio, notes)
│   └── pages/                    # Page/view-specific styles (skill-tree, grid, deep-dive HUD, profile, admin, notes)
├── js/
│   ├── core/                     # Shared utilities, theme, PWA registration, portfolio controller
│   ├── data/                     # Portfolio & skill tree dataset (portfolio-data.js)
│   ├── features/                 # Feature modules (3D tree, grid, HUD, admin, profile, notes, audio, search)
│   └── pages/                    # ES module page entry points (main.js, notes.js)
├── docs/1
│   ├── adr/                      # Architecture Decision Records
│   ├── agents/                   # Agent workflow docs referenced by AGENTS.md
│   └── specs/                    # Feature specifications
├── AGENTS.md                     # Coding agent configuration
└── GLOSSARY.md                   # Project Thai domain glossary
```
