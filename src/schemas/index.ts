import { z } from "zod";

export const DocHeadingSchema = z.object({
  level: z.number().int().min(1).max(6),
  text: z.string().min(1),
  id: z.string().optional(),
});

export const DocCodeBlockSchema = z.object({
  language: z.string(),
  code: z.string(),
});

export const DocPageSchema = z.object({
  id: z.string().min(1),
  url: z.string().url(),
  path: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  headings: z.array(DocHeadingSchema),
  codeBlocks: z.array(DocCodeBlockSchema),
  rawText: z.string(),
  markdownFile: z.string().min(1),
  links: z.array(z.string()),
  crawledAt: z.string(),
});

export const DocIndexSchema = z.object({
  schemaVersion: z.literal("1.0").default("1.0"),
  slug: z.string().min(1),
  sourceUrl: z.string().url(),
  allowedPathPrefix: z.string().min(1),
  crawledAt: z.string(),
  pageCount: z.number().int().nonnegative(),
  pages: z.array(DocPageSchema),
});

export const VisualTypeSchema = z.enum([
  "title_card",
  "concept_diagram",
  "feature_grid",
  "code_workflow",
  "comparison_table",
  "summary",
]);

export const DiagramStepSchema = z.object({
  label: z.string().min(1),
  detail: z.string().min(1),
});

export const ArchitectureLayerSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  examples: z.array(z.string()).optional(),
});

export const CodeSnippetSchema = z.object({
  title: z.string().optional(),
  language: z.string().min(1),
  code: z.string().min(1),
});

export const ComparisonDataSchema = z.object({
  headers: z.array(z.string().min(1)).min(2),
  rows: z.array(z.array(z.string())).min(1),
});

export const SceneSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  section: z.string().min(1),
  narration: z.string().min(1),
  visualType: VisualTypeSchema,
  keyPoints: z.array(z.string().min(1)).min(3).max(5),
  durationHintSec: z.number().positive(),
  callout: z.string().optional(),
  diagramSteps: z.array(DiagramStepSchema).optional(),
  architectureLayers: z.array(ArchitectureLayerSchema).optional(),
  codeSnippet: CodeSnippetSchema.optional(),
  comparison: ComparisonDataSchema.optional(),
  sourceUrls: z.array(z.string().url()).optional(),
});

export const StoryboardSchema = z.object({
  schemaVersion: z.literal("1.0").default("1.0"),
  slug: z.string().min(1),
  videoTitle: z.string().min(1),
  subtitle: z.string().optional(),
  sourceUrl: z.string().url(),
  generatedAt: z.string(),
  scenes: z.array(SceneSchema).min(1),
});

export const ManifestSceneSchema = SceneSchema.extend({
  audioFile: z.string().min(1),
  audioDurationSec: z.number().positive(),
  paddingSec: z.number().nonnegative(),
  startFrame: z.number().int().nonnegative(),
  durationInFrames: z.number().int().positive(),
});

export const ManifestSchema = z.object({
  schemaVersion: z.literal("1.0").default("1.0"),
  slug: z.string().min(1),
  videoTitle: z.string().min(1),
  subtitle: z.string().optional(),
  fps: z.number().int().positive().default(30),
  width: z.number().int().positive().default(1920),
  height: z.number().int().positive().default(1080),
  totalDurationSec: z.number().positive(),
  totalFrames: z.number().int().positive(),
  audioDir: z.string().min(1),
  outputVideoPath: z.string().min(1),
  generatedAt: z.string(),
  scenes: z.array(ManifestSceneSchema).min(1),
});

export type DocHeading = z.infer<typeof DocHeadingSchema>;
export type DocCodeBlock = z.infer<typeof DocCodeBlockSchema>;
export type DocPage = z.infer<typeof DocPageSchema>;
export type DocIndex = z.infer<typeof DocIndexSchema>;
export type VisualType = z.infer<typeof VisualTypeSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;
export type ManifestScene = z.infer<typeof ManifestSceneSchema>;
export type Manifest = z.infer<typeof ManifestSchema>;
