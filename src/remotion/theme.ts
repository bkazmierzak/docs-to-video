export const THEME = {
  colors: {
    bgPrimary: "#080d1a",
    bgSecondary: "#0f172a",
    surface: "#151f33",
    surfaceElevated: "#1c2942",
    border: "rgba(148, 163, 184, 0.18)",
    borderStrong: "rgba(56, 189, 248, 0.4)",
    textPrimary: "#f8fafc",
    textSecondary: "#cbd5e1",
    textMuted: "#94a3b8",
    accentBlue: "#38bdf8",
    accentIndigo: "#818cf8",
    accentEmerald: "#34d399",
    accentAmber: "#fbbf24",
    codeBg: "#0b1120",
  },
  fonts: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, "Helvetica Neue", Arial, sans-serif',
    mono: '"SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
  },
  layout: {
    width: 1920,
    height: 1080,
    paddingX: 96,
    paddingTop: 64,
    paddingBottom: 88,
  },
} as const;
