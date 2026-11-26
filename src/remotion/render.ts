import fs from "node:fs/promises";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type { PipelineConfig } from "../config.js";
import { ManifestSchema, type Manifest } from "../schemas/index.js";

export interface RenderOptions {
  previewSceneNumber?: number;
}

export async function runRenderStage(
  config: PipelineConfig,
  options: RenderOptions
): Promise<string> {
  const manifestPath = path.join(config.outDir, "manifest.json");
  const rawManifest = await fs.readFile(manifestPath, "utf-8");
  const fullManifest: Manifest = ManifestSchema.parse(JSON.parse(rawManifest));

  let renderManifest: Manifest = fullManifest;
  let outputPath = fullManifest.outputVideoPath;

  if (options.previewSceneNumber !== undefined) {
    const idx = options.previewSceneNumber - 1;
    if (idx < 0 || idx >= fullManifest.scenes.length) {
      throw new Error(
        `Preview scene ${options.previewSceneNumber} out of range (1..${fullManifest.scenes.length})`
      );
    }
    const targetScene = fullManifest.scenes[idx];
    const slicedScene = {
      ...targetScene,
      startFrame: 0,
    };
    renderManifest = {
      ...fullManifest,
      totalFrames: slicedScene.durationInFrames,
      totalDurationSec: Number(
        (slicedScene.durationInFrames / fullManifest.fps).toFixed(3)
      ),
      scenes: [slicedScene],
    };
    outputPath = path.join(
      config.outDir,
      `preview-${targetScene.id}.mp4`
    );
    console.log(
      `\n[preview] Rendering single-scene preview for ${targetScene.id} (${slicedScene.durationInFrames} frames) -> ${outputPath}`
    );
  } else {
    console.log(
      `\n[render] Rendering full video (${fullManifest.totalFrames} frames, ${fullManifest.totalDurationSec.toFixed(2)}s) -> ${outputPath}`
    );
  }

  const entryPoint = path.resolve("src/remotion/index.ts");
  console.log(`[render] Bundling Remotion entry ${entryPoint} with publicDir=${config.outDir}`);

  const serveUrl = await bundle({
    entryPoint,
    publicDir: config.outDir,
    webpackOverride: (webpackConfig) => ({
      ...webpackConfig,
      resolve: {
        ...webpackConfig.resolve,
        extensionAlias: {
          ".js": [".ts", ".tsx", ".js", ".jsx"],
          ...webpackConfig.resolve?.extensionAlias,
        },
      },
    }),
    onProgress: (progress) => {
      if (progress === 100) {
        console.log("[render] Bundle complete (100%)");
      }
    },
  });

  const inputProps = { manifest: renderManifest };
  const composition = await selectComposition({
    serveUrl,
    id: "DocsToVideo",
    inputProps,
  });

  let lastLoggedPct = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: outputPath,
    inputProps,
    overwrite: true,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastLoggedPct + 20 || pct === 100) {
        lastLoggedPct = pct;
        console.log(`[render] Encoding progress: ${pct}%`);
      }
    },
  });

  console.log(`[render] Finished: ${outputPath}\n`);
  return outputPath;
}
