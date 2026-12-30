# Wilson's Garden · 电子花园

An interactive top-down pixel garden built with vanilla HTML5 Canvas, CSS, ES Modules, and decoupled JSON content. All on-site interactive demos are scripted local replays (no live AI calls, no calendar reading, no email sending).

**Live Site:** `https://willllsonwen.github.io/wilsons-garden/`

## Currently Open

- **Garden Exterior (`#/`)** — Free-roam pixel garden with automatic system-time Day / Dusk / Night lighting, duck pond, garden lanterns, walk-in doorways, and subtle interactive garden Easter eggs.
- **Language Café (`#/cafe`)** — Interactive 15-second speaking-to-script demo rotating across 3 structured English story recipes (Mechanical Watch, GPS, Winter Solstice) with original diagrams, prompt-adapted pastries, and 5 same-story expression flip cards.
- **Garden Overview (`#/browse`)** — Streamlined 4-space directory covering Language Café (open), plus Moot Court, Daily Post, and Blind-Test Studio (upcoming / not yet open).

## Content Structure & Whitelist Deployment

| File | What it controls |
|---|---|
| `data/site.json` | Contact info (`byline`, `email`, `links`) and brand copy |
| `data/estate.json` | Garden layout, cottages, and open/upcoming status |
| `data/cafe.json` | Language Café welcome guide, recipes, pastries, and 5-card expression beans |
| `data/overview.json` | Streamlined 4-space overview cards separating actual workflows from scripted site examples |

Deployment via `.github/workflows/pages.yml` runs `python3 scripts/publish_gate.py --source . --build _dist` first, validating the strict public file whitelist and rejecting unapproved files before uploading `_dist/` to GitHub Pages.
