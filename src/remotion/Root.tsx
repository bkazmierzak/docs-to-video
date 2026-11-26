import React from "react";
import { Composition, type CalculateMetadataFunction } from "remotion";
import type { Manifest } from "../schemas/index.js";
import {
  VideoComposition,
  type VideoCompositionProps,
} from "./VideoComposition.js";

const DEFAULT_MANIFEST: Manifest = {
  schemaVersion: "1.0",
  slug: "preview-placeholder",
  videoTitle: "Documentation Overview",
  subtitle: "Automated Technical Walkthrough",
  fps: 30,
  width: 1920,
  height: 1080,
  totalDurationSec: 5,
  totalFrames: 150,
  audioDir: "audio",
  outputVideoPath: "out/preview.mp4",
  generatedAt: "2026-01-01T00:00:00.000Z",
  scenes: [
    {
      id: "scene-01",
      title: "Overview",
      section: "Introduction",
      narration: "Placeholder scene.",
      visualType: "title_card",
      keyPoints: [
        "Automated documentation crawler",
        "Zero-API-key storyboard workflow",
        "Remotion 1080p video rendering",
      ],
      durationHintSec: 5,
      audioFile: "audio/scene-01.mp3",
      audioDurationSec: 4.4,
      paddingSec: 0.6,
      startFrame: 0,
      durationInFrames: 150,
    },
  ],
};

const calculateMetadata: CalculateMetadataFunction<VideoCompositionProps> = ({
  props,
}) => {
  const m = props.manifest;
  return {
    durationInFrames: Math.max(1, m.totalFrames),
    fps: m.fps,
    width: m.width,
    height: m.height,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DocsToVideo"
      component={VideoComposition}
      durationInFrames={DEFAULT_MANIFEST.totalFrames}
      fps={DEFAULT_MANIFEST.fps}
      width={DEFAULT_MANIFEST.width}
      height={DEFAULT_MANIFEST.height}
      defaultProps={{ manifest: DEFAULT_MANIFEST }}
      calculateMetadata={calculateMetadata}
    />
  );
};
