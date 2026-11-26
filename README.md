# docs-to-video

A general, reusable TypeScript and Node.js pipeline that crawls any target documentation URL and its linked subdocuments, validates a structured scene storyboard, synthesizes narrated voiceover audio, and renders a polished 1080p MP4 video using Playwright, Remotion, and FFmpeg.

**Zero paid API keys required.** Designed for workflows where **Google Antigravity** (with a Google AI Pro subscription) acts as the AI engine to synthesize `storyboard.json` directly from crawled documentation—no `GEMINI_API_KEY` or third-party LLM/TTS API keys needed.

---

## Architecture & Pipeline Stages

1. **Stage 1 (`crawl`)**: Uses headless Playwright Chromium + Cheerio + Turndown to crawl the root URL and linked pages matching `--prefix`, stripping site chrome (navbars, sidebars, footers) and saving clean Markdown (`data/<slug>/docs/*.md`) and `data/<slug>/doc_index.json`.
2. **Stage 2 (`storyboard`)**: Validates `data/<slug>/storyboard.json` against strict Zod schemas (`StoryboardSchema`), or exports `data/<slug>/storyboard_brief.md` (`--export-brief`) so Antigravity can generate the script directly from crawled docs without API keys.
3. **Stage 3 (`tts`)**: Synthesizes per-scene narration MP3s into `out/<slug>/audio/` using zero-API-key neural TTS (`node-edge-tts`, with automatic fallback to macOS `say` + `ffmpeg`), probes exact durations via `ffprobe`, and writes `out/<slug>/manifest.json` at `1920x1080` @ `30fps`.
4. **Stage 4 (`preview` / `render`)**: Bundles modular dark-mode React/Remotion compositions in `src/remotion/` and renders either a single-scene preview clip (`out/<slug>/preview-scene-XX.mp4`) or the full video (`out/<slug>/<slug>.mp4`).

---

## Prerequisites

- **Node.js** `v20+` (verified on `v24.11.1`)
- **FFmpeg & FFprobe** (on macOS: `brew install ffmpeg`)

---

## Setup

```bash
npm install
npx playwright install chromium
cp .env.example .env
```

`.env.example` requires **no API keys**:

```dotenv
SOURCE_URL=https://code.visualstudio.com/docs/agents/overview
ALLOWED_PATH_PREFIX=/docs/agents/
OUTPUT_SLUG=vscode-agents-overview
OUTPUT_DIR=./out
TTS_VOICE=en-US-AndrewNeural
TTS_PROVIDER=auto
```

---

## CLI Reference

Run any stage via `npm run pipeline -- [options]`:

| Flag | Description | Default |
| :--- | :--- | :--- |
| `--url <url>` | Target documentation root URL | `https://code.visualstudio.com/docs/agents/overview` |
| `--prefix <path>` | Allowed URL path prefix to stay within subtree | `/docs/agents/` |
| `--slug <slug>` | Output folder slug under `data/<slug>/` & `out/<slug>/` | `vscode-agents-overview` (or derived from `--url`) |
| `--stage <stage>` | `crawl`, `storyboard`, `tts`, `preview`, `render`, or `all` | `all` |
| `--scene <n>` | 1-based scene number for `--stage preview` | `1` |
| `--input <path>` | Import and validate an external `storyboard.json` | — |
| `--export-brief` | Generate `data/<slug>/storyboard_brief.md` from `doc_index.json` | `false` |
| `--voice <name>` | TTS voice name | `en-US-AndrewNeural` |
| `--tts-provider <mode>` | `auto`, `edge`, or `system` (macOS `say` + `ffmpeg`) | `auto` |
| `--max-pages <n>` | Maximum pages to crawl | `50` |
| `--delay-ms <n>` | Polite delay between crawled pages (ms) | `350` |
| `--out-dir <dir>` | Base output directory | `./out` |

---

## Running the VS Code AI Agents Test Case

```bash
# 1. Crawl the VS Code AI Agents docs
npm run pipeline -- --stage crawl

# 2. Validate storyboard.json (or export brief for Antigravity)
npm run pipeline -- --stage storyboard

# 3. Synthesize narrated audio + 30fps manifest.json
npm run pipeline -- --stage tts

# 4. Render a single-scene preview first to verify layout and audio sync
npm run pipeline -- --stage preview --scene 1

# 5. Render the full 1080p MP4
npm run pipeline -- --stage render
```

Output video: `out/vscode-agents-overview/vscode-agents-overview.mp4`.

---

## Reusing `docs-to-video` on Any Documentation Site

1. **Crawl the new docs site**:
   ```bash
   npm run pipeline -- --stage crawl \
     --url https://example.com/docs/getting-started \
     --prefix /docs/ \
     --slug example-docs
   ```
2. **Generate the brief and author `storyboard.json` in Antigravity (no API key)**:
   ```bash
   npm run pipeline -- --stage storyboard --slug example-docs --export-brief
   ```
   Ask Antigravity to read `data/example-docs/doc_index.json` (and `storyboard_brief.md`) and write `data/example-docs/storyboard.json` matching `StoryboardSchema` in `src/schemas/index.ts`, then validate:
   ```bash
   npm run pipeline -- --stage storyboard --slug example-docs
   ```
3. **Generate voiceover and render**:
   ```bash
   npm run pipeline -- --stage tts --slug example-docs
   npm run pipeline -- --stage preview --slug example-docs --scene 1
   npm run pipeline -- --stage render --slug example-docs
   ```

---

## Project Layout

```text
src/
├── cli.ts                  # Unified CLI entry point
├── config.ts               # CLI flag + .env resolution
├── schemas/index.ts        # Shared Zod schemas (DocIndex, Storyboard, Manifest)
├── crawler/                # Playwright BFS crawler + Cheerio/Turndown extraction
├── storyboard/             # Storyboard validator and brief exporter
├── tts/                    # node-edge-tts + macOS say fallback + ffprobe probing
└── remotion/               # Modular dark-mode slides, diagrams, and MP4 renderer
```
