import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { ManifestScene } from "../../schemas/index.js";
import { THEME } from "../theme.js";

interface ConceptDiagramProps {
  scene: ManifestScene;
}

export const ConceptDiagram: React.FC<ConceptDiagramProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const steps = scene.diagramSteps ?? [];
  const layers = scene.architectureLayers ?? [];

  const activeStepIndex =
    steps.length > 0
      ? Math.min(
          steps.length - 1,
          Math.floor(
            (frame / Math.max(1, scene.durationInFrames - 15)) * steps.length
          )
        )
      : 0;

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
      {/* Mode A: Animated Step Loop / Flow */}
      {steps.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(4, steps.length)}, 1fr)`,
            gap: 22,
          }}
        >
          {steps.map((step, idx) => {
            const isActive = idx === activeStepIndex;
            const enter = interpolate(frame, [idx * 10, idx * 10 + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  padding: "28px 26px",
                  borderRadius: 18,
                  backgroundColor: isActive
                    ? THEME.colors.surfaceElevated
                    : THEME.colors.surface,
                  border: `2px solid ${
                    isActive ? THEME.colors.accentBlue : THEME.colors.border
                  }`,
                  boxShadow: isActive
                    ? "0 12px 36px rgba(56, 189, 248, 0.16)"
                    : "none",
                  opacity: enter,
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: THEME.fonts.mono,
                      fontSize: 22,
                      fontWeight: 700,
                      backgroundColor: isActive
                        ? THEME.colors.accentBlue
                        : "rgba(56, 189, 248, 0.15)",
                      color: isActive ? "#08101f" : THEME.colors.accentBlue,
                    }}
                  >
                    {idx + 1}
                  </span>
                  {idx < steps.length - 1 && (
                    <span
                      style={{
                        fontSize: 28,
                        color: isActive
                          ? THEME.colors.accentBlue
                          : THEME.colors.textMuted,
                      }}
                    >
                      →
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: THEME.colors.textPrimary,
                  }}
                >
                  {step.label}
                </div>
                <div
                  style={{
                    fontSize: 21,
                    lineHeight: 1.45,
                    color: THEME.colors.textSecondary,
                  }}
                >
                  {step.detail}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mode B: Architecture Separation Layers */}
      {layers.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {layers.map((layer, idx) => {
            const enter = interpolate(frame, [idx * 12, idx * 12 + 20], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const accentPalette = [
              THEME.colors.accentBlue,
              THEME.colors.accentIndigo,
              THEME.colors.accentEmerald,
            ];
            const accent = accentPalette[idx % accentPalette.length];
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 28,
                  padding: "24px 30px",
                  borderRadius: 18,
                  backgroundColor: THEME.colors.surface,
                  border: `1px solid ${THEME.colors.border}`,
                  borderLeft: `6px solid ${accent}`,
                  opacity: enter,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: THEME.colors.textPrimary,
                      marginBottom: 6,
                    }}
                  >
                    {layer.name}
                  </div>
                  <div
                    style={{
                      fontSize: 22,
                      color: THEME.colors.textSecondary,
                      lineHeight: 1.4,
                    }}
                  >
                    {layer.role}
                  </div>
                </div>
                {layer.examples && layer.examples.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 10,
                      maxWidth: 600,
                      justifyContent: "flex-end",
                    }}
                  >
                    {layer.examples.map((ex, i) => (
                      <span
                        key={i}
                        style={{
                          padding: "8px 14px",
                          borderRadius: 10,
                          backgroundColor: "rgba(15, 23, 42, 0.85)",
                          border: `1px solid ${THEME.colors.border}`,
                          fontFamily: THEME.fonts.mono,
                          fontSize: 18,
                          color: accent,
                        }}
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Key Points & Callout strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: scene.callout ? "2fr 1fr" : "1fr",
          gap: 24,
          alignItems: "stretch",
        }}
      >
        <div
          style={{
            padding: "22px 28px",
            borderRadius: 16,
            backgroundColor: "rgba(21, 31, 51, 0.78)",
            border: `1px solid ${THEME.colors.border}`,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {scene.keyPoints.map((kp, i) => (
            <div
              key={i}
              style={{
                fontSize: 22,
                lineHeight: 1.4,
                color: THEME.colors.textSecondary,
                display: "flex",
                gap: 12,
                opacity: interpolate(frame, [16 + i * 8, 28 + i * 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              <span style={{ color: THEME.colors.accentBlue, fontWeight: 700 }}>
                ▸
              </span>
              <span>{kp}</span>
            </div>
          ))}
        </div>

        {scene.callout && (
          <div
            style={{
              padding: "22px 26px",
              borderRadius: 16,
              backgroundColor: "rgba(52, 211, 153, 0.1)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: THEME.colors.accentEmerald,
              }}
            >
              Key Takeaway
            </div>
            <div
              style={{
                fontSize: 22,
                lineHeight: 1.4,
                color: THEME.colors.textPrimary,
                fontWeight: 500,
              }}
            >
              {scene.callout}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
