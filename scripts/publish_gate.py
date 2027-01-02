#!/usr/bin/env python3
"""
Strict public publish-whitelist gate for Wilson's Garden (Public Repo).

Permits ONLY the 29 approved runtime files (Garden Exterior + Language Café + Daily Post + Public 4-Space Overview).
Actively rejects Moot Court interior files, unapproved drafts, private links, or stray files,
and assembles ONLY the runtime whitelist into `--build <dir>` for GitHub Pages deployment.
"""
import argparse
import json
import re
import shutil
import sys
from pathlib import Path

RUNTIME_WHITELIST = [
    ".nojekyll",
    "index.html",
    "assets/og-cover.png",
    "assets/media/watch_mechanism.svg",
    "assets/media/sculpture_vil.svg",
    "assets/media/ice_core_mechanism.svg",
    "assets/media/solstice_light.svg",
    "assets/media/sculpture_sphinx_met.jpg",
    "assets/media/ice_coin_met.jpg",
    "styles/tokens.css",
    "styles/game.css",
    "src/main.js",
    "src/dataLoader.js",
    "src/i18n.js",
    "src/game/engine.js",
    "src/game/pixelArt.js",
    "src/game/timeOfDay.js",
    "src/game/estateScene.js",
    "src/game/cafeScene.js",
    "src/game/cafeModals.js",
    "src/game/postScene.js",
    "src/game/postModals.js",
    "src/game/topicVisuals.js",
    "data/site.json",
    "data/estate.json",
    "data/overview.json",
    "data/topicAnchors.json",
    "data/cafe.json",
    "data/dailyPost.json",
]

# Non-runtime repository metadata files permitted in the repo (NOT copied into _dist)
REPO_META_WHITELIST = {
    "README.md",
    ".gitignore",
    ".github/workflows/pages.yml",
    "scripts/publish_gate.py",
}

FORBIDDEN_PATTERNS = [
    (re.compile(r'"publicApproved"\s*:\s*false', re.IGNORECASE), "contains publicApproved: false"),
    (re.compile(r"drive\.google\.com/drive/folders", re.IGNORECASE), "contains private Google Drive folder link"),
    (re.compile(r"docs\.google\.com/document", re.IGNORECASE), "contains private Google Docs link"),
    (re.compile(r"chatgpt\.com/s/", re.IGNORECASE), "contains private ChatGPT share URL"),
    (re.compile(r"14A_WilsonsGarden|私有交接|00_AGY_执行提示词", re.IGNORECASE), "contains internal handoff reference"),
    (re.compile(r"本地测试版|local staging", re.IGNORECASE), "contains staging-only label"),
    (re.compile(r"RECIPE-NYE|nye_waterfront", re.IGNORECASE), "contains removed NYE draft reference"),
]

IGNORED_DIRS = {".git", "__pycache__", ".DS_Store"}


def collect_repo_files(root: Path, exclude_build: Path | None) -> set[str]:
    found: set[str] = set()
    for p in root.rglob("*"):
        if p.is_dir():
            continue
        rel_parts = p.relative_to(root).parts
        if any(part in IGNORED_DIRS or part == ".DS_Store" for part in rel_parts):
            continue
        if exclude_build is not None:
            try:
                p.resolve().relative_to(exclude_build.resolve())
                continue
            except ValueError:
                pass
        found.add(p.relative_to(root).as_posix())
    return found


def check_text_file(rel: str, full_path: Path, errors: list[str]) -> None:
    if full_path.suffix.lower() not in {".html", ".js", ".css", ".json", ".md", ".yml", ".yaml", ".svg"}:
        return
    try:
        text = full_path.read_text(encoding="utf-8")
    except Exception as exc:
        errors.append(f"[UNREADABLE] {rel}: {exc}")
        return

    if full_path.suffix.lower() == ".json":
        try:
            parsed = json.loads(text)
            if isinstance(parsed, dict) and parsed.get("publicApproved") is False:
                errors.append(f"[UNAPPROVED] {rel}: top-level publicApproved is false")
        except json.JSONDecodeError as exc:
            errors.append(f"[INVALID_JSON] {rel}: {exc}")

    if rel == "scripts/publish_gate.py":
        return

    for pattern, reason in FORBIDDEN_PATTERNS:
        if pattern.search(text):
            errors.append(f"[FORBIDDEN_CONTENT] {rel}: {reason}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate and assemble whitelisted public bundle.")
    parser.add_argument("--source", default=".", help="Source repository directory")
    parser.add_argument("--build", default=None, help="Optional output directory (e.g. _dist)")
    args = parser.parse_args()

    source = Path(args.source).resolve()
    build_dir = Path(args.build).resolve() if args.build else None

    errors: list[str] = []
    allowed_all = set(RUNTIME_WHITELIST) | REPO_META_WHITELIST
    found_files = collect_repo_files(source, build_dir)

    for rel in RUNTIME_WHITELIST:
        if rel not in found_files:
            errors.append(f"[MISSING_REQUIRED] {rel}")

    unexpected = sorted(found_files - allowed_all)
    for rel in unexpected:
        errors.append(f"[UNAPPROVED_FILE] {rel} is not in the public whitelist")

    for rel in sorted(found_files):
        check_text_file(rel, source / rel, errors)

    if errors:
        print("PUBLISH GATE FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    if build_dir is not None:
        if build_dir.exists():
            shutil.rmtree(build_dir)
        build_dir.mkdir(parents=True, exist_ok=True)
        for rel in RUNTIME_WHITELIST:
            dst = build_dir / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source / rel, dst)
        print(f"PUBLISH GATE PASSED: copied {len(RUNTIME_WHITELIST)} whitelisted runtime files to {build_dir}")
    else:
        print(f"PUBLISH GATE PASSED: verified {len(RUNTIME_WHITELIST)} runtime files + {len(found_files & REPO_META_WHITELIST)} repo metadata files")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
