import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { ManifestScene } from "../../schemas/index.js";
import { THEME } from "../theme.js";

interface CodeWorkflowProps {
  scene: ManifestScene;
}

export const CodeWorkflow: React.FC<CodeWorkflowProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const snippet = scene.codeSnippet;

  return (
    <div
      style={{
        flex: 1,
        display: "grid",
        gridTemplateColumns: snippet ? "1.05fr 1.15fr" : "1fr",
        gap: 32,
        alignItems: "stretch",
      }}
    >
      {/* Left column: Step-by-step key points */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {scene.keyPoints.map((point, idx) => {
            const opacity = interpolate(
              frame,
              [idx * 10, idx * 10 + 16],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            const x = interpolate(frame, [idx * 10, idx * 10 + 16], [-18, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={idx}
                style={{
                  padding: "20px 24px",
                  borderRadius: 16,
                  backgroundColor: THEME.colors.surface,
                  border: `1px solid ${THEME.colors.border}`,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 16,
                  opacity,
                  transform: `translateX(${x}px)`,
                }}
              >
                <span
                  style={{
                    minWidth: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: "rgba(129, 140, 248, 0.2)",
                    color: THEME.colors.accentIndigo,
                    fontFamily: THEME.fonts.mono,
                    fontSize: 19,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {idx + 1}
                </span>
                <span
                  style={{
                    fontSize: 24,
                    lineHeight: 1.38,
                    color: THEME.colors.textPrimary,
                    fontWeight: 500,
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
              padding: "18px 22px",
              borderRadius: 14,
              backgroundColor: "rgba(52, 211, 153, 0.1)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              fontSize: 21,
              lineHeight: 1.4,
              color: THEME.colors.textPrimary,
            }}
          >
            <strong style={{ color: THEME.colors.accentEmerald }}>Note: </strong>
            {scene.callout}
          </div>
        )}
      </div>

      {/* Right column: Code / Config card */}
      {snippet && (
        <div
          style={{
            borderRadius: 18,
            backgroundColor: THEME.colors.codeBg,
            border: `1px solid ${THEME.colors.borderStrong}`,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            boxShadow: "0 20px 44px rgba(0, 0, 0, 0.4)",
            opacity: interpolate(frame, [6, 22], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              padding: "14px 22px",
              backgroundColor: "#111a2e",
              borderBottom: `1px solid ${THEME.colors.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: "#f87171",
                }}
              />
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: "#fbbf24",
                }}
              />
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: "#34d399",
                }}
              />
              <span
                style={{
                  marginLeft: 12,
                  fontFamily: THEME.fonts.mono,
                  fontSize: 19,
                  color: THEME.colors.textSecondary,
                }}
              >
                {snippet.title || "Configuration"}
              </span>
            </div>
            <span
              style={{
                fontFamily: THEME.fonts.mono,
                fontSize: 16,
                color: THEME.colors.accentBlue,
                textTransform: "uppercase",
              }}
            >
              {snippet.language}
            </span>
          </div>

          <pre
            style={{
              margin: 0,
              padding: "26px 28px",
              flex: 1,
              fontFamily: THEME.fonts.mono,
              fontSize: 21,
              lineHeight: 1.55,
              color: "#e2e8f0",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              overflow: "hidden",
            }}
          >
            {snippet.code}
          </pre>
        </div>
      )}
    </div>
  );
};
