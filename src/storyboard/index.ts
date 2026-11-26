import fs from "node:fs/promises";
import path from "node:path";
import type { PipelineConfig } from "../config.js";
import { StoryboardSchema, type Storyboard } from "../schemas/index.js";
import { exportStoryboardBrief } from "./brief.js";

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

export async function runStoryboardStage(
  config: PipelineConfig
): Promise<Storyboard | null> {
  await fs.mkdir(config.dataDir, { recursive: true });
  const targetPath = path.join(config.dataDir, "storyboard.json");

  if (config.exportBrief) {
    const briefPath = await exportStoryboardBrief(config);
    console.log(`[storyboard] Exported doc digest to ${briefPath}`);
  }

  if (config.inputStoryboardPath) {
    console.log(`[storyboard] Importing storyboard from ${config.inputStoryboardPath}`);
    const raw = await fs.readFile(config.inputStoryboardPath, "utf-8");
    const parsed = StoryboardSchema.parse(JSON.parse(raw));
    await fs.writeFile(targetPath, JSON.stringify(parsed, null, 2), "utf-8");
    console.log(`[storyboard] Validated and saved to ${targetPath}`);
    printStoryboardSummary(parsed);
    return parsed;
  }

  if (!(await fileExists(targetPath))) {
    const indexPath = path.join(config.dataDir, "doc_index.json");
    if (await fileExists(indexPath)) {
      const briefPath = await exportStoryboardBrief(config);
      console.log(`\n[storyboard] Missing ${targetPath}`);
      console.log(`[storyboard] Exported brief to ${briefPath}`);
      console.log(
        `[storyboard] Next step (zero API keys): Ask Antigravity to read ${indexPath} (or ${briefPath}) and write ${targetPath}, then re-run --stage storyboard.\n`
      );
      return null;
    }
    throw new Error(
      `Missing ${targetPath} and ${indexPath}. Run --stage crawl first.`
    );
  }

  const raw = await fs.readFile(targetPath, "utf-8");
  const parsed = StoryboardSchema.parse(JSON.parse(raw));
  console.log(`[storyboard] Validated ${targetPath}`);
  printStoryboardSummary(parsed);
  return parsed;
}

function printStoryboardSummary(storyboard: Storyboard): void {
  const totalHintSec = storyboard.scenes.reduce(
    (sum, s) => sum + s.durationHintSec,
    0
  );
  console.log(
    `[storyboard] "${storyboard.videoTitle}" — ${storyboard.scenes.length} scenes (~${Math.round(totalHintSec)}s estimated)`
  );
  for (const scene of storyboard.scenes) {
    console.log(
      `  - ${scene.id} [${scene.visualType}] ${scene.title} (${scene.keyPoints.length} bullets, ~${scene.durationHintSec}s)`
    );
  }
  console.log("");
}
