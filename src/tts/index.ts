import fs from "node:fs/promises";
import path from "node:path";
import type { PipelineConfig } from "../config.js";
import {
  ManifestSchema,
  StoryboardSchema,
  type Manifest,
  type ManifestScene,
} from "../schemas/index.js";
import { probeAudioDurationSec } from "./probe.js";
import { synthesizeNarration } from "./providers.js";

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const SCENE_PADDING_SEC = 0.6; // 0.3s lead-in + 0.3s tail breathing room

export async function runTtsStage(config: PipelineConfig): Promise<Manifest> {
  const storyboardPath = path.join(config.dataDir, "storyboard.json");
  const rawStoryboard = await fs.readFile(storyboardPath, "utf-8");
  const storyboard = StoryboardSchema.parse(JSON.parse(rawStoryboard));

  const audioDir = path.join(config.outDir, "audio");
  await fs.mkdir(audioDir, { recursive: true });

  console.log(
    `\n[tts] Synthesizing ${storyboard.scenes.length} scenes (voice=${config.ttsVoice}, provider=${config.ttsProvider})`
  );

  const manifestScenes: ManifestScene[] = [];
  let cursorFrame = 0;

  for (let i = 0; i < storyboard.scenes.length; i++) {
    const scene = storyboard.scenes[i];
    const relAudioFile = `audio/${scene.id}.mp3`;
    const absAudioFile = path.join(config.outDir, relAudioFile);

    const { providerUsed } = await synthesizeNarration(
      scene.narration,
      absAudioFile,
      config.ttsVoice,
      config.ttsProvider
    );

    const audioDurationSec = await probeAudioDurationSec(absAudioFile);
    const totalSceneSec = audioDurationSec + SCENE_PADDING_SEC;
    const durationInFrames = Math.ceil(totalSceneSec * FPS);

    console.log(
      `[tts] (${i + 1}/${storyboard.scenes.length}) ${scene.id}.mp3 via ${providerUsed}: ${audioDurationSec.toFixed(2)}s -> ${durationInFrames} frames @ ${FPS}fps`
    );

    manifestScenes.push({
      ...scene,
      audioFile: relAudioFile,
      audioDurationSec,
      paddingSec: SCENE_PADDING_SEC,
      startFrame: cursorFrame,
      durationInFrames,
    });

    cursorFrame += durationInFrames;
  }

  const totalDurationSec = Number((cursorFrame / FPS).toFixed(3));
  const outputVideoPath = path.join(config.outDir, `${config.slug}.mp4`);

  const manifest = ManifestSchema.parse({
    schemaVersion: "1.0",
    slug: config.slug,
    videoTitle: storyboard.videoTitle,
    ...(storyboard.subtitle ? { subtitle: storyboard.subtitle } : {}),
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    totalDurationSec,
    totalFrames: cursorFrame,
    audioDir,
    outputVideoPath,
    generatedAt: new Date().toISOString(),
    scenes: manifestScenes,
  });

  const manifestPath = path.join(config.outDir, "manifest.json");
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");

  console.log(
    `[tts] Wrote ${manifestPath} (${manifest.totalFrames} frames, ${manifest.totalDurationSec.toFixed(2)}s)\n`
  );
  return manifest;
}
