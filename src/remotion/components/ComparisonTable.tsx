import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { ManifestScene } from "../../schemas/index.js";
import { THEME } from "../theme.js";

interface ComparisonTableProps {
  scene: ManifestScene;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const table = scene.comparison;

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
      {table && (
        <div
          style={{
            borderRadius: 18,
            overflow: "hidden",
            border: `1px solid ${THEME.colors.border}`,
            backgroundColor: THEME.colors.surface,
          }}
        >
          {/* Header Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${table.headers.length}, 1fr)`,
              backgroundColor: THEME.colors.surfaceElevated,
              borderBottom: `2px solid ${THEME.colors.borderStrong}`,
              padding: "20px 28px",
              gap: 20,
            }}
          >
            {table.headers.map((header, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: 23,
                  fontWeight: 700,
                  color: THEME.colors.accentBlue,
                  letterSpacing: "0.02em",
                }}
              >
                {header}
              </div>
            ))}
          </div>

          {/* Data Rows */}
          {table.rows.map((row, rIdx) => {
            const rowOpacity = interpolate(
              frame,
              [8 + rIdx * 8, 22 + rIdx * 8],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return (
              <div
                key={rIdx}
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${table.headers.length}, 1fr)`,
                  padding: "20px 28px",
                  gap: 20,
                  borderTop:
                    rIdx === 0 ? "none" : `1px solid ${THEME.colors.border}`,
                  backgroundColor:
                    rIdx % 2 === 1 ? "rgba(15, 23, 42, 0.35)" : "transparent",
                  opacity: rowOpacity,
                }}
              >
                {row.map((cell, cIdx) => (
                  <div
                    key={cIdx}
                    style={{
                      fontSize: 22,
                      lineHeight: 1.38,
                      fontWeight: cIdx === 0 ? 700 : 400,
                      color:
                        cIdx === 0
                          ? THEME.colors.textPrimary
                          : THEME.colors.textSecondary,
                    }}
                  >
                    {cell}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Key points strip */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        {scene.keyPoints.map((kp, i) => (
          <div
            key={i}
            style={{
              flex: "1 1 280px",
              padding: "16px 22px",
              borderRadius: 14,
              backgroundColor: "rgba(21, 31, 51, 0.85)",
              border: `1px solid ${THEME.colors.border}`,
              fontSize: 21,
              lineHeight: 1.38,
              color: THEME.colors.textSecondary,
            }}
          >
            <span style={{ color: THEME.colors.accentEmerald, marginRight: 10 }}>
              ✓
            </span>
            {kp}
          </div>
        ))}
      </div>
    </div>
  );
};
