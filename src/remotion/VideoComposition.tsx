import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import type { Manifest, ManifestScene } from "../schemas/index.js";
import { CodeWorkflow } from "./components/CodeWorkflow.js";
import { ComparisonTable } from "./components/ComparisonTable.js";
import { ConceptDiagram } from "./components/ConceptDiagram.js";
import { FeatureGrid } from "./components/FeatureGrid.js";
import { SlideLayout } from "./components/SlideLayout.js";
import { SummarySlide } from "./components/SummarySlide.js";
import { TitleCard } from "./components/TitleCard.js";

export interface VideoCompositionProps {
  [key: string]: unknown;
  manifest: Manifest;
}

const AUDIO_LEAD_IN_FRAMES = 9; // 0.3s at 30fps

const SceneVisual: React.FC<{
  scene: ManifestScene;
  videoTitle: string;
  subtitle?: string;
}> = ({ scene, videoTitle, subtitle }) => {
  switch (scene.visualType) {
    case "title_card":
      return (
        <TitleCard scene={scene} videoTitle={videoTitle} subtitle={subtitle} />
      );
    case "concept_diagram":
      return <ConceptDiagram scene={scene} />;
    case "feature_grid":
      return <FeatureGrid scene={scene} />;
    case "code_workflow":
      return <CodeWorkflow scene={scene} />;
    case "comparison_table":
      return <ComparisonTable scene={scene} />;
    case "summary":
      return <SummarySlide scene={scene} />;
    default:
      return <FeatureGrid scene={scene} />;
  }
};

export const VideoComposition: React.FC<VideoCompositionProps> = ({
  manifest,
}) => {
  const globalFrame = useCurrentFrame();

  return (
    <>
      {manifest.scenes.map((scene, idx) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
        >
          <SlideLayout
            section={scene.section}
            title={scene.title}
            videoTitle={manifest.videoTitle}
            sceneIndex={idx}
            totalScenes={manifest.scenes.length}
            globalFrame={globalFrame}
            totalFrames={manifest.totalFrames}
            sceneDurationInFrames={scene.durationInFrames}
            hideHeader={scene.visualType === "title_card"}
          >
            <SceneVisual
              scene={scene}
              videoTitle={manifest.videoTitle}
              subtitle={manifest.subtitle}
            />
          </SlideLayout>

          <Sequence from={AUDIO_LEAD_IN_FRAMES}>
            <Audio src={staticFile(scene.audioFile)} />
          </Sequence>
        </Sequence>
      ))}
    </>
  );
};
