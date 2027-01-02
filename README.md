# Wilson's Garden · 电子花园

An interactive top-down pixel garden built with vanilla HTML5 Canvas, CSS, ES Modules, and decoupled JSON content. All on-site interactive demos are scripted local replays (no live AI calls, no calendar reading, no email sending).

**Live Site:** `https://willllsonwen.github.io/wilsons-garden/`

## Currently Open

- **Garden Exterior (`#/`)** — Free-roam pixel garden with automatic system-time Day / Dusk / Night lighting, duck pond, garden lanterns, walk-in doorways, and subtle interactive garden Easter eggs.
- **Language Café (`#/cafe`)** — Interactive 15-second speaking-to-script demo rotating across 3 contrasting English story recipes (Mechanical Watch, Greenland Ice Cores & Roman Economy, Winter Solstice) with original schematics, prompt-adapted pastries, 5 quick-flip beans, and expandable source-labeled expression archives.
- **Daily Post (`#/post`)** — Vintage post office interior featuring 08:00 confirm-first morning check-in, 08:05 speaking review cards, 17:00 weather & layered outfit rack, 22:00 ZPD science-humanities issues (Watch, Classical Sculpture, Ice Cores & Rome) with interactive visual models and 3-dimension self-checks, plus honest session-isolated weekly reflection.
- **Garden Overview (`#/browse`)** — Streamlined 4-space directory covering Language Café & Daily Post (open), plus Moot Court and Blind-Test Studio (upcoming / not yet open).

## Content Structure & Whitelist Deployment

| File | What it controls |
|---|---|
| `data/site.json` | Contact info (`byline`, `email`, `links`) and brand copy |
| `data/estate.json` | Garden layout, cottages, and open/upcoming status |
| `data/topicAnchors.json` | Shared bilingual term pools, visual metadata, and museum public-domain artifact cards |
| `data/cafe.json` | Language Café welcome guide, 3 recipes, pastries, and proof-of-work notes |
| `data/dailyPost.json` | Daily Post confirm-first check-in, weather outfits, 3 ZPD issues, and weekly archive |
| `data/overview.json` | Streamlined 4-space overview cards separating actual workflows from scripted site examples |

Deployment via `.github/workflows/pages.yml` runs `python3 scripts/publish_gate.py --source . --build _dist` first, validating the strict public file whitelist and rejecting unapproved files before uploading `_dist/` to GitHub Pages.
