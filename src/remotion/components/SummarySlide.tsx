import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { ManifestScene } from "../../schemas/index.js";
import { THEME } from "../theme.js";

interface SummarySlideProps {
  scene: ManifestScene;
}

export const SummarySlide: React.FC<SummarySlideProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 24,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {scene.keyPoints.map((point, idx) => {
          const itemSpring = spring({
            frame: Math.max(0, frame - idx * 8),
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          return (
            <div
              key={idx}
              style={{
                padding: "22px 28px",
                borderRadius: 16,
                backgroundColor: THEME.colors.surface,
                border: `1px solid ${THEME.colors.border}`,
                display: "flex",
                alignItems: "center",
                gap: 22,
                opacity: itemSpring,
                transform: `translateY(${(1 - itemSpring) * 16}px)`,
              }}
            >
              <span
                style={{
                  minWidth: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: "rgba(52, 211, 153, 0.16)",
                  border: "1px solid rgba(52, 211, 153, 0.45)",
                  color: THEME.colors.accentEmerald,
                  fontFamily: THEME.fonts.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ✓
              </span>
              <span
                style={{
                  fontSize: 27,
                  lineHeight: 1.35,
                  fontWeight: 500,
                  color: THEME.colors.textPrimary,
                }}
              >
                {point}
              </span>
            </div>
          );
        })}
      </div>

      {scene.callout && (
        <div
          style={{
            padding: "24px 30px",
            borderRadius: 18,
            background:
              "linear-gradient(135deg, rgba(56, 189, 248, 0.16), rgba(129, 140, 248, 0.16))",
            border: `1px solid ${THEME.colors.borderStrong}`,
            fontSize: 26,
            fontWeight: 600,
            color: THEME.colors.textPrimary,
            opacity: interpolate(frame, [24, 40], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {scene.callout}
        </div>
      )}
    </div>
  );
};
