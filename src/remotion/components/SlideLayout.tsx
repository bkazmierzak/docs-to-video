import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme.js";

interface SlideLayoutProps {
  section: string;
  title: string;
  videoTitle: string;
  sceneIndex: number;
  totalScenes: number;
  globalFrame: number;
  totalFrames: number;
  sceneDurationInFrames: number;
  hideHeader?: boolean;
  children: React.ReactNode;
}

export const SlideLayout: React.FC<SlideLayoutProps> = ({
  section,
  title,
  videoTitle,
  sceneIndex,
  totalScenes,
  globalFrame,
  totalFrames,
  sceneDurationInFrames,
  hideHeader = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, sceneDurationInFrames - 10), sceneDurationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const overallProgress = Math.min(
    1,
    Math.max(0, (globalFrame + 1) / Math.max(1, totalFrames))
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.colors.bgPrimary,
        fontFamily: THEME.fonts.sans,
        color: THEME.colors.textPrimary,
        overflow: "hidden",
      }}
    >
      {/* Subtle radial glow & grid backdrop */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 18% 15%, rgba(56, 189, 248, 0.14), transparent 46%), radial-gradient(circle at 85% 80%, rgba(129, 140, 248, 0.12), transparent 50%)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Main content safe frame */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          padding: `${THEME.layout.paddingTop}px ${THEME.layout.paddingX}px ${THEME.layout.paddingBottom}px`,
          display: "flex",
          flexDirection: "column",
          boxSizing: "border-box",
          opacity,
        }}
      >
        {!hideHeader && (
          <div
            style={{
              marginBottom: 32,
              transform: `translateY(${(1 - headerSpring) * 14}px)`,
              opacity: headerSpring,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 16px",
                borderRadius: 999,
                backgroundColor: "rgba(56, 189, 248, 0.12)",
                border: `1px solid ${THEME.colors.borderStrong}`,
                color: THEME.colors.accentBlue,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              <span>{section}</span>
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 52,
                lineHeight: 1.15,
                fontWeight: 750,
                letterSpacing: "-0.02em",
                color: THEME.colors.textPrimary,
              }}
            >
              {title}
            </h1>
          </div>
        )}

        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          {children}
        </div>
      </div>

      {/* Bottom footer bar + progress indicator */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 62,
          padding: `0 ${THEME.layout.paddingX}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "rgba(8, 13, 26, 0.85)",
          borderTop: `1px solid ${THEME.colors.border}`,
          fontSize: 20,
          color: THEME.colors.textMuted,
        }}
      >
        <span style={{ fontWeight: 500 }}>{videoTitle}</span>
        <span style={{ fontFamily: THEME.fonts.mono, fontSize: 18 }}>
          Scene {String(sceneIndex + 1).padStart(2, "0")} /{" "}
          {String(totalScenes).padStart(2, "0")}
        </span>
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            height: 5,
            width: `${overallProgress * 100}%`,
            background: `linear-gradient(90deg, ${THEME.colors.accentBlue}, ${THEME.colors.accentIndigo}, ${THEME.colors.accentEmerald})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
