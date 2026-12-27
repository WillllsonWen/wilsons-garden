# Wilson's Garden · 电子花园

An interactive top-down pixel garden built with vanilla HTML5 Canvas, CSS, ES Modules, and decoupled JSON content.

**Live Site:** `https://willllsonwen.github.io/wilsons-garden/`

## Currently Open

- **Garden Exterior (`#/`)** — Free-roam pixel garden with automatic system-time Day / Dusk / Night lighting, duck pond, garden lanterns, and walk-in doorways.
- **Language Café (`#/cafe`)** — Interactive 15-second speaking-to-script demo, 3 structured English story recipes (Mechanical Watch, GPS, Winter Solstice) with original diagrams, prompt-adapted pastries, and 5-card expression review.
- **Garden Overview (`#/browse`)** — Streamlined 4-space overview covering Language Café, Legal Archive, Daily Post, and Blind-Test Studio.

## Content Structure (No Build Step)

| File | What it controls |
|---|---|
| `data/site.json` | Contact info (`byline`, `email`, `links`) and brand copy |
| `data/estate.json` | Garden layout, cottages, and open/upcoming status |
| `data/cafe.json` | Language Café welcome guide, recipes, pastries, and 5-card expression beans |
| `data/overview.json` | Streamlined 4-space overview cards |

Edit any JSON file and push to `main` — GitHub Actions (`.github/workflows/pages.yml`) automatically deploys the updated site to GitHub Pages.
