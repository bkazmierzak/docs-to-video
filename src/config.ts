import "dotenv/config";
import path from "node:path";
import { parseArgs } from "node:util";

export type PipelineStage =
  | "crawl"
  | "storyboard"
  | "tts"
  | "preview"
  | "render"
  | "all";

export type TtsProviderMode = "auto" | "edge" | "system";

export interface PipelineConfig {
  sourceUrl: string;
  allowedPathPrefix: string;
  slug: string;
  stage: PipelineStage;
  sceneNumber: number;
  inputStoryboardPath?: string;
  exportBrief: boolean;
  ttsVoice: string;
  ttsProvider: TtsProviderMode;
  maxPages: number;
  delayMs: number;
  outputBaseDir: string;
  dataDir: string;
  outDir: string;
  help: boolean;
}

const DEFAULT_URL = "https://code.visualstudio.com/docs/agents/overview";
const DEFAULT_PREFIX = "/docs/agents/";
const DEFAULT_SLUG = "vscode-agents-overview";
const DEFAULT_OUT_DIR = "./out";
const DEFAULT_VOICE = "en-US-AndrewNeural";

export function deriveSlugFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname
      .split("/")
      .map((s) => s.trim())
      .filter(Boolean);
    const tail = segments.slice(-2).join("-") || parsed.hostname;
    const cleaned = tail
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return cleaned || "docs-video";
  } catch {
    return "docs-video";
  }
}

export function derivePrefixFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const pathname = parsed.pathname;
    if (pathname.endsWith("/")) {
      return pathname;
    }
    const lastSlash = pathname.lastIndexOf("/");
    if (lastSlash <= 0) {
      return "/";
    }
    return pathname.slice(0, lastSlash + 1);
  } catch {
    return "/";
  }
}

export function printCliHelp(): void {
  console.log(`
docs-to-video — Zero-API-key documentation-to-video pipeline

Usage:
  npm run pipeline -- [options]

Options:
  --url <url>             Target documentation root URL
                          (default: ${DEFAULT_URL})
  --prefix <path>         Allowed URL path prefix to stay within subtree
                          (default: ${DEFAULT_PREFIX})
  --slug <slug>           Output slug under data/<slug>/ and out/<slug>/
                          (default: ${DEFAULT_SLUG}, or derived from --url)
  --stage <stage>         crawl | storyboard | tts | preview | render | all
                          (default: all)
  --scene <n>             1-based scene number for --stage preview (default: 1)
  --input <path>          Import & validate an external storyboard.json
  --export-brief          Write data/<slug>/storyboard_brief.md from doc_index.json
  --voice <name>          TTS voice name (default: ${DEFAULT_VOICE})
  --tts-provider <mode>   auto | edge | system (default: auto)
  --max-pages <n>         Maximum pages to crawl (default: 50)
  --delay-ms <n>          Delay between crawled requests in ms (default: 350)
  --out-dir <dir>         Base output directory (default: ${DEFAULT_OUT_DIR})
  --help, -h              Show this help message
`);
}

function parsePositiveInt(value: string | undefined, fallback: number, name: string): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid positive integer for ${name}: "${value}"`);
  }
  return parsed;
}

export function loadConfig(argv: string[] = process.argv.slice(2)): PipelineConfig {
  const { values } = parseArgs({
    args: argv,
    options: {
      url: { type: "string" },
      prefix: { type: "string" },
      slug: { type: "string" },
      stage: { type: "string" },
      scene: { type: "string" },
      input: { type: "string" },
      "export-brief": { type: "boolean", default: false },
      voice: { type: "string" },
      "tts-provider": { type: "string" },
      "max-pages": { type: "string" },
      "delay-ms": { type: "string" },
      "out-dir": { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  const envUrl = process.env.SOURCE_URL?.trim();
  const envPrefix = process.env.ALLOWED_PATH_PREFIX?.trim();
  const envSlug = process.env.OUTPUT_SLUG?.trim();
  const envOutDir = process.env.OUTPUT_DIR?.trim();
  const envVoice = process.env.TTS_VOICE?.trim();
  const envTtsProvider = process.env.TTS_PROVIDER?.trim();

  const sourceUrl = values.url?.trim() || envUrl || DEFAULT_URL;
  const urlOverriddenOnCli = Boolean(values.url?.trim()) && values.url?.trim() !== DEFAULT_URL;

  const allowedPathPrefix =
    values.prefix?.trim() ||
    (urlOverriddenOnCli ? derivePrefixFromUrl(sourceUrl) : envPrefix) ||
    DEFAULT_PREFIX;

  const slug =
    values.slug?.trim() ||
    (urlOverriddenOnCli ? deriveSlugFromUrl(sourceUrl) : envSlug) ||
    (sourceUrl === DEFAULT_URL ? DEFAULT_SLUG : deriveSlugFromUrl(sourceUrl));

  const rawStage = (values.stage?.trim() || "all") as PipelineStage;
  const validStages: PipelineStage[] = [
    "crawl",
    "storyboard",
    "tts",
    "preview",
    "render",
    "all",
  ];
  if (!validStages.includes(rawStage)) {
    throw new Error(
      `Invalid --stage "${rawStage}". Expected one of: ${validStages.join(", ")}`
    );
  }

  const rawProvider = (values["tts-provider"]?.trim() || envTtsProvider || "auto") as TtsProviderMode;
  if (!["auto", "edge", "system"].includes(rawProvider)) {
    throw new Error(
      `Invalid --tts-provider "${rawProvider}". Expected one of: auto, edge, system`
    );
  }

  const outputBaseDir = values["out-dir"]?.trim() || envOutDir || DEFAULT_OUT_DIR;

  return {
    sourceUrl,
    allowedPathPrefix,
    slug,
    stage: rawStage,
    sceneNumber: parsePositiveInt(values.scene, 1, "--scene"),
    inputStoryboardPath: values.input?.trim()
      ? path.resolve(values.input.trim())
      : undefined,
    exportBrief: Boolean(values["export-brief"]),
    ttsVoice: values.voice?.trim() || envVoice || DEFAULT_VOICE,
    ttsProvider: rawProvider,
    maxPages: parsePositiveInt(values["max-pages"], 50, "--max-pages"),
    delayMs: parsePositiveInt(values["delay-ms"], 350, "--delay-ms"),
    outputBaseDir,
    dataDir: path.resolve("data", slug),
    outDir: path.resolve(outputBaseDir, slug),
    help: Boolean(values.help),
  };
}
