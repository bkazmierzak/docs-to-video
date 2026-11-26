import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { ManifestScene } from "../../schemas/index.js";
import { THEME } from "../theme.js";

interface FeatureGridProps {
  scene: ManifestScene;
}

const ACCENTS = [
  THEME.colors.accentBlue,
  THEME.colors.accentIndigo,
  THEME.colors.accentEmerald,
  THEME.colors.accentAmber,
  THEME.colors.accentBlue,
];

export const FeatureGrid: React.FC<FeatureGridProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cols = scene.keyPoints.length <= 4 ? 2 : 3;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 28,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: 24,
          alignContent: "center",
        }}
      >
        {scene.keyPoints.map((point, idx) => {
          const cardSpring = spring({
            frame: Math.max(0, frame - idx * 8),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          const accent = ACCENTS[idx % ACCENTS.length];
          return (
            <div
              key={idx}
              style={{
                padding: "30px 30px",
                borderRadius: 20,
                backgroundColor: THEME.colors.surface,
                border: `1px solid ${THEME.colors.border}`,
                borderTop: `4px solid ${accent}`,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                opacity: cardSpring,
                transform: `translateY(${(1 - cardSpring) * 20}px)`,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: "rgba(15, 23, 42, 0.85)",
                  border: `1px solid ${accent}`,
                  color: accent,
                  fontFamily: THEME.fonts.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                0{idx + 1}
              </div>
              <div
                style={{
                  fontSize: 27,
                  lineHeight: 1.4,
                  fontWeight: 600,
                  color: THEME.colors.textPrimary,
                }}
              >
                {point}
              </div>
            </div>
          );
        })}
      </div>

      {scene.callout && (
        <div
          style={{
            padding: "22px 28px",
            borderRadius: 16,
            backgroundColor: "rgba(56, 189, 248, 0.1)",
            border: `1px solid ${THEME.colors.borderStrong}`,
            fontSize: 24,
            color: THEME.colors.textPrimary,
            display: "flex",
            alignItems: "center",
            gap: 16,
            opacity: interpolate(frame, [20, 36], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <span
            style={{
              fontFamily: THEME.fonts.mono,
              fontSize: 18,
              fontWeight: 700,
              color: THEME.colors.accentBlue,
              padding: "6px 12px",
              borderRadius: 8,
              backgroundColor: "rgba(56, 189, 248, 0.16)",
            }}
          >
            TIP
          </span>
          <span>{scene.callout}</span>
        </div>
      )}
    </div>
  );
};
