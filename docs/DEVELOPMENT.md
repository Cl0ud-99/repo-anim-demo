# Pop-up desk animation

Three.js paper-card animation with hand-drawn artwork, content-driven sticker motion, swappable card themes and three alternate desk environments.

## Current checkpoint

- Original 15-card animation: approximately 35 seconds at 60 fps.
- Paper bending, layered stickers, camera moves, depth of field, the 28–29 second folding wave and motion blur are implemented.
- Three alternate card themes: `ui`, `motion`, `design`. Each has **all 15 cards illustrated** (silhouette cards, per-card layer depth in `src/cards/depth.js`) and renders as a complete 35-second film.
- Three alternate environments: `night`, `studio`, `cafe`. The default is `shoji`.
- Review videos, contact sheets and the complete copy plans are in [`out/demo/`](../out/demo/).
- Online demo: [ysj-cli.github.io/repo-anim](https://ysj-cli.github.io/repo-anim/) and [cl0ud-99.github.io/repo-anim-demo](https://cl0ud-99.github.io/repo-anim-demo/) — the three complete 15-card theme films on one page, switched in place with the UI / Motion / Design buttons. Two independent public repositories carry the same site, source and README, and each deploys its own GitHub Pages copy: this one and Cl0ud-99/repo-anim-demo.
- Parallel export: `$env:QS='&theme=design'; node renderpar.mjs out/video_design.mp4 1440 1800 4` renders in N headless Chrome instances and joins the segments losslessly.
- No theme or environment has been selected by the user yet. This checkpoint does not imply approval.

See [`CHECKPOINT.md`](../CHECKPOINT.md) for the committed baseline. The latest original-card polish and broad-stroke correction are recorded in [`CHECKPOINT-2026-12-03-polish.md`](../CHECKPOINT-2026-12-03-polish.md); the three five-card theme demo films and their checks are recorded in [`CHECKPOINT-2026-12-03-themes.md`](../CHECKPOINT-2026-12-03-themes.md).

## Requirements

- Node.js and npm.
- Google Chrome. Capture scripts currently use the Windows executable path `C:/Program Files/Google/Chrome/Application/chrome.exe`.
- FFmpeg / FFprobe on `PATH` for rendering and contact sheets.
- Python with NumPy for `audio.py`; Pillow is also used by comparison-sheet utilities.

## Run locally

Run in this directory:

```powershell
npm ci
```

```powershell
node server.mjs
```

Open `http://127.0.0.1:5178/` for the theme page (the three finished films), or `http://127.0.0.1:5178/play.html` for the live animation, which starts with a play/pause button and a time scrubber. Both pages load three.js and the fonts from `vendor/` (copied from `node_modules`), so the site also runs on any static host without `npm ci`; `npm ci` is only needed for the capture and render scripts.

## Swap cards and rooms

Append URL parameters to `play.html`:

- `?theme=ui`, `?theme=motion`, or `?theme=design`: use a demo theme.
- `?room=night`, `?room=studio`, or `?room=cafe`: change the environment.
- `?theme=ui&room=cafe`: combine a theme and an environment.
- `?swap=4:gsap,7:tldraw`: replace individual slots (zero-based).
- `?cards=tailwind,motion,penpot`: replace the first slots; unspecified slots retain the selected theme.
- `?t=28.6`: pause at a particular time.

Original theme and room: `?theme=original&room=shoji`.

Registries: `src/lineup.js`, `src/cards/index.js`, `src/rooms/index.js`.

## Render

Full-resolution original lineup, without audio:

```powershell
node render.mjs out/video_only.mp4 1440 1800
```

If a local preview is already running on port 5178, reuse it instead of starting a second server:

```powershell
$env:PORT='5178'; $env:REUSE_SERVER='1'; node render.mjs out/video_preview_export.mp4 1440 1800
```

`REUSE_SERVER=1` leaves that server running after the export. These environment variables persist in the PowerShell terminal; clear both before returning to renderer-managed exports (including after stopping the preview):

```powershell
Remove-Item Env:REUSE_SERVER, Env:PORT -ErrorAction SilentlyContinue
```

Without `REUSE_SERVER`, the renderer starts and closes its own server as before, using port 5182 unless `PORT` is set.

Render a demo theme and room:

```powershell
$env:QS='&theme=ui&room=cafe'; node render.mjs out/video_ui_cafe.mp4 1440 1800
```

Clear the render override before returning to the default:

```powershell
Remove-Item Env:QS -ErrorAction SilentlyContinue
```

Capture selected frames:

```powershell
$env:NOREF='1'; $env:TAG='review_'; node snap.mjs out/review.jpg 1.8 20.5 28.6 31.6
```

`finish.sh` synthesizes the soundtrack and muxes the final video. Its comparison and contact-sheet steps require a local `ref/original.mp4`, which is deliberately not included in Git. Run that script from Git Bash only when the local reference is available.

## Files kept local

`node_modules/`, `ref/`, `snaps/`, final large renders directly under `out/`, credentials and local configuration are excluded from Git. Existing local files are not deleted. Source, the dependency lockfile, scripts and the six review clips plus stills under `out/demo/` are included.

The reference footage is not redistributed. The soundtrack is synthesized by `audio.py`. New theme illustrations are original schematic drawings, not copies of tool logos.

## Checks

There is currently no automated test suite: the default npm test command is a placeholder and fails by design. Baseline syntax checks and demo-file validation are recorded in `CHECKPOINT.md`; the latest original-card syntax, timeline, preview and export checks are recorded in `CHECKPOINT-2026-12-03-polish.md`, and the three five-card theme demo checks in `CHECKPOINT-2026-12-03-themes.md`. Each record states what was actually checked; it does not certify future changes.
