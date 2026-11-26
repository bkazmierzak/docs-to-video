import { loadConfig, printCliHelp } from "./config.js";

async function main(): Promise<void> {
  const config = loadConfig();

  if (config.help) {
    printCliHelp();
    return;
  }

  console.log("=== docs-to-video ===");
  console.log(`Stage:  ${config.stage}`);
  console.log(`URL:    ${config.sourceUrl}`);
  console.log(`Prefix: ${config.allowedPathPrefix}`);
  console.log(`Slug:   ${config.slug}`);
  console.log(`Data:   ${config.dataDir}`);
  console.log(`Out:    ${config.outDir}`);

  if (config.stage === "crawl" || config.stage === "all") {
    const { runCrawler } = await import("./crawler/index.js");
    await runCrawler(config);
  }

  if (config.stage === "storyboard" || config.stage === "all") {
    const { runStoryboardStage } = await import("./storyboard/index.js");
    const sb = await runStoryboardStage(config);
    if (!sb && config.stage === "all") {
      console.log(
        "[pipeline] Stopping before TTS/Render until storyboard.json is created."
      );
      return;
    }
  }

  if (config.stage === "tts" || config.stage === "all") {
    const { runTtsStage } = await import("./tts/index.js");
    await runTtsStage(config);
  }

  if (config.stage === "preview") {
    const { runRenderStage } = await import("./remotion/render.js");
    await runRenderStage(config, { previewSceneNumber: config.sceneNumber });
  }

  if (config.stage === "render" || config.stage === "all") {
    const { runRenderStage } = await import("./remotion/render.js");
    await runRenderStage(config, {});
  }
}

main().catch((err) => {
  console.error("\n[error]", err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
