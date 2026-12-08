# Checkpoint: themes and rooms review demos

- Date: 2026-12-01.
- Local checkpoint branch: `checkpoint/2026-12-01-themes-scenes`.
- Tag: `checkpoint-2026-12-01-themes-scenes`.
- Purpose: preserve the current project before selecting a card theme and environment or continuing illustration work.

## Saved state

1. The original 15-card, approximately 35-second animation, built with Three.js and Canvas2D artwork.
2. Per-card sticker layers, content-driven motion, pop-up bends, camera choreography, focus improvements, wave folding, sparkles and wave-only motion blur.
3. Three card-theme modules: `src/cards/ui.js`, `motion.js`, `design.js`. Each contains **three fully drawn demo cards**, plus a 15-entry copy plan. Each theme currently leaves the original cards in slots 3–14 as placeholders.
4. Three environment modules: `src/rooms/night.js`, `studio.js`, `cafe.js`; the original environment remains `shoji`.
5. URL-controlled theme, individual-card and environment swapping through `src/lineup.js`.
6. Rendering, frame capture, camera fitting, synthesized soundtrack and comparison scripts.
7. Six review videos, their still sheets and the full theme-copy document in `out/demo/`.

The existing `package.json` intentionally remains unchanged. It uses CommonJS for package metadata, while `.mjs` tools and browser ES-module sources run as before. Its npm test script is still a placeholder, not a passing test suite.

## Validation performed for this checkpoint

- Syntax checks passed for all **36 JavaScript / MJS files** in the project source and top-level tooling. Browser modules were checked as ES modules without changing package configuration.
- Python AST parsing passed for all **4 top-level Python scripts**.
- `package.json` and `package-lock.json` parsed successfully.
- All relative module imports in `src/` resolve to existing files.
- FFprobe read all six review clips: **720 × 900**, **60 fps**.
  - Theme clips: 373 frames each; approximately 6.217 seconds (animation frames 0–372).
  - Room clips: 361 frames each; approximately 6.017 seconds (animation frames 1590–1950).
- The demo still sheets were visually inspected in the preceding production pass. That pass also checked the default scene against an existing final render at 20.5 seconds, with a mean absolute difference of approximately 1.25/255. A new complete 35-second render was **not** performed as part of creating this checkpoint.
- File-name and token-pattern checks found no project credential files or embedded access tokens in the submitted project files.

`CHECKPOINT.sha256` records the SHA-256 of every staged project file other than the manifest itself. Git also records the exact committed contents.

## Deliberately excluded from Git

- `node_modules/` (restore with `npm ci`).
- `ref/` including original/reference video footage.
- `snaps/` including working captures and scratch scripts.
- Final large renders directly under `out/`, audio WAV output and comparison outputs.
- Logs, local editor configuration and any credentials.

These existing local files are retained on disk, not deleted. The checkpoint includes the six small review videos and stills under `out/demo/`.

## Pending creative work

- The user has not selected or approved a card theme or environment.
- Each alternate card theme has 12 unillustrated slots. The 15-entry text plan is ready but does not mean all 15 cards have been built.
- Full-length exports combining alternate themes and environments have not been produced.
- The parade-shot wall angle, Real-ESRGAN face detail, foreground standing pencils around 20–22 seconds and Papercraft framing remain known original-recreation polish gaps.
- Studio window shadows and cafe leaf shadows can be softened if requested.

## Resume

Follow the requirements and commands in `README.md`. Theme and environment choices are independent; examples include `?theme=ui&room=cafe` or `?theme=design&room=studio`.

This checkpoint saves the current state; it does not select a theme, modify the timeline or approve the review demos.
