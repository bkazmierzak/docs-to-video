import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { ManifestScene } from "../../schemas/index.js";
import { THEME } from "../theme.js";

interface TitleCardProps {
  scene: ManifestScene;
  videoTitle: string;
  subtitle?: string;
}

export const TitleCard: React.FC<TitleCardProps> = ({
  scene,
  videoTitle,
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const pillOpacity = interpolate(frame, [6, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
        paddingRight: 80,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignSelf: "flex-start",
          alignItems: "center",
          gap: 12,
          padding: "10px 22px",
          borderRadius: 999,
          backgroundColor: "rgba(56, 189, 248, 0.14)",
          border: `1px solid ${THEME.colors.borderStrong}`,
          color: THEME.colors.accentBlue,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          opacity: pillOpacity,
        }}
      >
        <span>{scene.section}</span>
      </div>

      <h1
        style={{
          margin: 0,
          fontSize: 78,
          lineHeight: 1.08,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          background: `linear-gradient(135deg, ${THEME.colors.textPrimary} 45%, ${THEME.colors.accentBlue} 100%)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          transform: `translateY(${(1 - titleSpring) * 24}px)`,
          opacity: titleSpring,
        }}
      >
        {videoTitle}
      </h1>

      {(subtitle || scene.callout) && (
        <p
          style={{
            margin: 0,
            fontSize: 32,
            lineHeight: 1.4,
            color: THEME.colors.textSecondary,
            maxWidth: 1280,
            opacity: interpolate(frame, [10, 26], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {subtitle || scene.callout}
        </p>
      )}

      {/* Key highlight pills */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 18,
          marginTop: 12,
        }}
      >
        {scene.keyPoints.map((point, idx) => {
          const itemOpacity = interpolate(
            frame,
            [18 + idx * 8, 32 + idx * 8],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const itemY = interpolate(
            frame,
            [18 + idx * 8, 32 + idx * 8],
            [16, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return (
            <div
              key={idx}
              style={{
                padding: "16px 24px",
                borderRadius: 14,
                backgroundColor: THEME.colors.surface,
                border: `1px solid ${THEME.colors.border}`,
                fontSize: 24,
                fontWeight: 500,
                color: THEME.colors.textPrimary,
                opacity: itemOpacity,
                transform: `translateY(${itemY}px)`,
              }}
            >
              <span style={{ color: THEME.colors.accentEmerald, marginRight: 10 }}>
                ●
              </span>
              {point}
            </div>
          );
        })}
      </div>

      {scene.sourceUrls && scene.sourceUrls[0] && (
        <div
          style={{
            marginTop: 12,
            fontFamily: THEME.fonts.mono,
            fontSize: 20,
            color: THEME.colors.textMuted,
            opacity: interpolate(frame, [28, 42], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Source: {scene.sourceUrls[0]}
        </div>
      )}
    </div>
  );
};
