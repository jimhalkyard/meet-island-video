# Google Meet for Island — Interactive Explainer Video

A programmatic, 4m 38.8s (278.8s / 8,364 frames @ 30 fps, 1920×1080) animated technical explainer titled **"Google Meet for Island"**. Built with **Remotion 4**, **React 18**, **TypeScript**, **Vite 6**, and a **Python 3.13 / `uv` / `edge-tts`** narration and caption pipeline.

A single source of truth — `src/data/scenes.json` — drives narration synthesis, cue timing, SRT generation, scene sequencing, and the interactive player, producing:

- **Interactive web player** (`dist/`) powered by `@remotion/player` with chapter navigation, synced clickable transcript, speed controls, and toggleable captions
- **Standalone 1080p MP4** (`output/google-meet-island-explainer.mp4`, H.264 / `yuv420p` / AAC)
- **Synchronized SRT subtitles** (`output/google-meet-island-explainer.srt`)
- **Preview stills** (12 PNG captures in `output/previews/`)

## Preview Gallery

| | |
| :---: | :---: |
| ![00 · The Desktop-App Trap](output/previews/00-island-reveal.png)<br>**00 · The Desktop-App Trap** | ![01 · The Lobby Decision Tree](output/previews/01-lobby-decision-tree.png)<br>**01 · The Lobby Decision Tree** |
| ![03 · Tab-First Sharing & Auto-PiP](output/previews/03-tab-sharing-split.png)<br>**03 · Tab-First Sharing & Auto-PiP** | ![04 · Pro Google Slides Delivery](output/previews/04-slides-studio-ink.png)<br>**04 · Pro Google Slides Delivery** |

## Architecture & Pipeline

```mermaid
flowchart LR
    Scenes["src/data/scenes.json"] --> TTS["scripts/generate-tts.py (edge-tts / macOS say)"]
    TTS --> Audio["public/audio/scene-*.mp3"]
    TTS --> Timings["src/data/timings.json"]
    TTS --> SRT["output/google-meet-island-explainer.srt"]
    Timings --> Comp["src/MeetIslandVideo.tsx (Remotion Composition)"]
    Audio --> Comp
    SceneUI["src/scenes/Scene0..7.tsx"] --> Comp
    Comp --> Web["Interactive Web Player (dist/)"]
    Comp --> MP4["output/google-meet-island-explainer.mp4"]
    Comp --> Stills["output/previews/*.png"]
```

- **TTS & timing (`scripts/generate-tts.py`)**: Synthesizes each scene with `edge-tts` (`en-US-GuyNeural` at `-2%`), falling back automatically to macOS `/usr/bin/say` + `/usr/bin/afconvert` (`Samantha`, `180wpm`, AAC `.m4a`) when `edge-tts` is unavailable or `--force-say` is passed. Measures exact durations via `ffprobe` (or macOS `/usr/bin/afinfo`), normalizes overlapping cues, splits long lines to ≤ 84 characters, and writes `src/data/timings.json` and `output/google-meet-island-explainer.srt`.
- **Dual-runtime audio resolution (`src/MeetIslandVideo.tsx`)**: Uses Remotion's `staticFile()` inside Studio/CLI renders (when `window.remotion_staticBase` is set) and Vite's `import.meta.env.BASE_URL` (`./`) in static web builds so subpath hosting works without rewriting asset paths.

## Chapters Overview

All timings reflect the current generated `src/data/timings.json` (8,364 frames @ 30 fps).

| Chapter | Start | Duration | Title | Key Topic |
| :--- | :--- | :--- | :--- | :--- |
| `00 · Cold Open` | `0:00` | 24.5s | The Desktop-App Trap | Why native Zoom/Teams habits break inside Island |
| `01 · Lobby Entry` | `0:24` | 42.2s | The Lobby Decision Tree | `Join now` vs. `g.co/present` vs. `g.co/companion` |
| `02 · Adaptive Audio` | `1:06` | 34.0s | Ad-Hoc Huddles | Adaptive Audio and the one-room, one-audio-node rule |
| `03 · Tab Sharing` | `1:40` | 53.1s | Tab-First Sharing & Auto-PiP | Island Tab vs. Entire Screen, Auto-PiP, and DLP |
| `04 · Slides Studio` | `2:33` | 39.4s | Pro Google Slides Delivery | Native Speaker Notes, Co-presenters, and Disappearing Ink |
| `05 · Push-to-Talk` | `3:13` | 31.1s | Opt-In Muscle Memory | Enabling Spacebar Push-to-Talk and `Cmd/Ctrl + D` / `E` |
| `06 · Handoffs` | `3:44` | 25.7s | Switch Here & Local Viewport | Mobile-to-desk transfers and local layout controls |
| `07 · AI Hygiene` | `4:09` | 28.9s | Enterprise-Safe AI & Wrap | Native Gemini notes, "Summary so far", and 4-habit checklist |

## Interactive Web Player

`src/player/App.tsx` wraps `MeetIslandVideo` in `@remotion/player` with:

- **Chapter navigation rail** showing section labels, start timestamps, and live per-chapter progress bars
- **Draggable, accessible timeline scrubber** with chapter boundary ticks
- **Live synced transcript** that highlights the active cue, auto-scrolls into view, and seeks on click
- **Playback controls**: play/pause, previous/next chapter, playback speed (`0.75x`, `1x`, `1.25x`, `1.5x`), toggleable burned-in captions (`CC`), mute/unmute, and fullscreen

### Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Play / pause |
| `←` / `→` | Seek −5s / +5s |
| `[` / `]` | Jump to previous / next chapter |
| `C` | Toggle captions (`CC`) |
| `F` | Toggle fullscreen |

## Prerequisites & Quick Start

### Prerequisites

- **Node.js** (LTS) and **npm**
- **Python `>=3.11`** (pinned to `3.13` in `.python-version`) and [`uv`](https://docs.astral.sh/uv/)
- **`ffprobe`** on `PATH` (cross-platform) or macOS **`/usr/bin/afinfo`** for measuring audio durations
- Network access for `edge-tts` synthesis (not required when using existing `public/audio/*.mp3` files, `--rebuild-cues`, or the macOS `--force-say` fallback)

### Install & Run

```bash
# Install JavaScript and Python dependencies
npm install
uv sync

# Launch the interactive web player at http://localhost:4173
npm run dev

# Open the composition in Remotion Studio
npm run studio

# Render the 1080p H.264 MP4 to output/google-meet-island-explainer.mp4
npm run render
```

## Available Commands

### npm Scripts (`package.json`)

| Command | Underlying Action | Description |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Start the interactive player dev server on port `4173` |
| `npm run build` | `vite build` | Build the static web player into `dist/` |
| `npm run preview` | `vite preview --port 4173` | Preview the production `dist/` bundle locally |
| `npm run studio` | `remotion studio src/index.ts` | Open Remotion Studio for frame-by-frame inspection |
| `npm run render` | `remotion render src/index.ts MeetIslandVideo output/google-meet-island-explainer.mp4 --concurrency=50%` | Render the full 1080p H.264/AAC MP4 |
| `npm run stills` | `node scripts/render-stills.mjs` | Bundle once and capture 12 preview PNGs to `output/previews/` |
| `npm run tts` | `uv run python scripts/generate-tts.py` | Synthesize narration audio, `timings.json`, and SRT |
| `npm run tts:rebuild` | `uv run python scripts/generate-tts.py --rebuild-cues` | Rebuild `timings.json` and SRT from existing MP3s without re-synthesizing |
| `npm run typecheck` | `tsc --noEmit` | Run TypeScript type checking |
| `npm run py:check` | `uv run ruff check scripts tests && uv run pyright && uv run pytest` | Lint, type-check, and test Python tooling |

### Helper Script & TTS CLI Flags

Serve an already-built `dist/` bundle using Python's built-in HTTP server:

```bash
./serve-explainer.sh        # defaults to http://localhost:4173
./serve-explainer.sh 8080   # custom port
```

`scripts/generate-tts.py` flags:

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--voice` | `en-US-GuyNeural` | `edge-tts` neural voice name |
| `--rate` | `-2%` | Speaking rate passed to `edge-tts` |
| `--force-say` | off | Skip `edge-tts` and use macOS `say` (`Samantha`, `180wpm`) + `afconvert` |
| `--rebuild-cues` | off | Recompute durations, `src/data/timings.json`, and SRT from existing `public/audio/*.mp3` files |

## Project Structure

```text
meet-island-video/
├── index.html                  # Vite entry HTML for the interactive player
├── package.json                # Node scripts and Remotion/Vite dependencies
├── pyproject.toml              # Python dependencies, ruff, pyright, and pytest config
├── remotion.config.ts          # Remotion render defaults (jpeg frames, h264, yuv420p, aac)
├── serve-explainer.sh          # Serve dist/ locally via python3 -m http.server
├── vite.config.ts              # Vite build config (base: './', outDir: 'dist')
├── scripts/
│   ├── generate-tts.py         # TTS synthesis, cue splitting, timings.json & SRT generator
│   └── render-stills.mjs       # Single-bundle capture of 12 PNG stills into output/previews/
├── tests/
│   └── test_generate_tts.py    # Unit tests for text cleanup, SRT parsing, cues, and schema
├── public/
│   └── audio/                  # Per-scene narration files (scene-0.mp3 .. scene-7.mp3)
├── output/
│   ├── google-meet-island-explainer.mp4   # Rendered 1080p video (gitignored)
│   ├── google-meet-island-explainer.srt   # Combined SRT subtitle track
│   └── previews/                          # 12 chapter preview PNGs
└── src/
    ├── index.ts                # Remotion entry point
    ├── Root.tsx                # Registers MeetIslandVideo composition
    ├── MeetIslandVideo.tsx     # Sequences scenes & resolves audio for Remotion/Vite
    ├── data/
    │   ├── scenes.json         # Single source of truth for script, takeaways, and padding
    │   ├── script.ts           # Typed wrapper + VIDEO_FPS / VIDEO_WIDTH / VIDEO_HEIGHT
    │   └── timings.json        # Generated frame timings and subtitle cues
    ├── components/             # Shared UI primitives (theme, browser frame, cursor, icons, overlays)
    ├── scenes/                 # Scene0ColdOpen.tsx .. Scene7AiHygieneOutro.tsx
    └── player/                 # Standalone interactive web player (App.tsx, main.tsx, styles.css)
```

## Customization Guide

### Edit Narration, Takeaways, or Pacing

Update `src/data/scenes.json`:

- `onScreenText`: Bullet takeaways shown in the player's right rail (and scene callouts).
- `voiceover`: Human-readable narration script.
- `ttsText`: Phonetic/TTS-normalized version passed to the synthesizer (e.g., `g dot co slash present` for natural pronunciation). `prettify_display_text()` in `scripts/generate-tts.py` converts those phrases back to crisp display text (`g.co/present`, `Q&A`, `DLP`, `IDE`, `Cmd/Ctrl + D`) when generating captions and SRT cues.
- `padSec`: Trailing silence/hold duration appended after each scene's audio (currently `0.85`s for scenes 0–6 and `4.5`s for the closing checklist).

### Change Voice, Rate, or Rebuild Cues

```bash
# Re-synthesize with a different edge-tts voice and speaking rate
uv run python scripts/generate-tts.py --voice en-US-AriaNeural --rate +0%

# Force offline macOS speech synthesis (.m4a output)
uv run python scripts/generate-tts.py --force-say

# Rebuild timings.json and SRT after tweaking display text, without re-synthesizing MP3s
npm run tts:rebuild
```

### Edit Visuals & Still Targets

- **Scene visuals**: Modify `src/scenes/Scene0ColdOpen.tsx` through `src/scenes/Scene7AiHygieneOutro.tsx`.
- **Palette & shared theme**: Edit `src/components/theme.ts`.
- **Preview still timestamps**: Update the `targets` array in `scripts/render-stills.mjs` (each entry specifies `name`, `sceneIdx`, `sec`, and optional `props` such as `{showCaptions: true}`).

### Regeneration Workflow

After editing `scenes.json` or scene components:

```bash
npm run tts
npm run py:check
npm run typecheck
npm run build
npm run render
npm run stills
```

## Static Hosting & Distribution

### Web Player (`dist/`)

`vite.config.ts` sets `base: './'`, and `src/MeetIslandVideo.tsx` resolves narration assets relative to `import.meta.env.BASE_URL`. That makes `dist/` portable to root domains and subpaths alike (such as GitHub Pages at `https://<user>.github.io/<repo>/`).

1. Build the bundle:
   ```bash
   npm run build
   ```
2. Test locally before publishing:
   ```bash
   ./serve-explainer.sh 4173
   # or: npm run preview
   ```
3. **GitHub Pages (configured):** Pushing to `main` automatically runs `.github/workflows/deploy-pages.yml` (`npm ci`, `npm run typecheck`, `npm run build`) and publishes `dist/` to https://jimhalkyard.github.io/meet-island-video/. You can also upload `dist/` to any other static host (Netlify, Cloudflare Pages, S3, or an internal web server).

### MP4 Video & Subtitles

- `output/*.mp4` is listed in `.gitignore` so large video binaries stay out of Git history. Distribute rendered MP4s via **GitHub Releases** or external video hosting alongside `output/google-meet-island-explainer.srt`.
- The default `npm run render` outputs a clean video without burned-in captions (ideal when pairing with the `.srt` sidecar). To render a version with burned-in captions:

```bash
npx remotion render src/index.ts MeetIslandVideo output/google-meet-island-explainer-cc.mp4 --props='{"showCaptions":true}'
```

## Quality Checks & Testing

```bash
# TypeScript type check (strict project check without emit)
npm run typecheck

# Python lint (ruff), type check (pyright), and unit tests (pytest)
npm run py:check
```

`tests/test_generate_tts.py` verifies `prettify_display_text()` replacements, SRT/WebVTT parsing (preserving punctuation inside spoken lines), overlap removal and balanced cue splitting (`<= 84` chars), SRT timestamp formatting, and the `src/data/scenes.json` schema.
