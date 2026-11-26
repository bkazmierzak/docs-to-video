import fs from "node:fs/promises";
import path from "node:path";
import type { PipelineConfig } from "../config.js";
import { DocIndexSchema, type DocIndex } from "../schemas/index.js";

export async function exportStoryboardBrief(config: PipelineConfig): Promise<string> {
  const indexPath = path.join(config.dataDir, "doc_index.json");
  const raw = await fs.readFile(indexPath, "utf-8");
  const docIndex: DocIndex = DocIndexSchema.parse(JSON.parse(raw));

  const lines: string[] = [
    `# Storyboard Brief: ${docIndex.slug}`,
    "",
    `- **Source URL**: ${docIndex.sourceUrl}`,
    `- **Allowed Prefix**: ${docIndex.allowedPathPrefix}`,
    `- **Crawled Pages**: ${docIndex.pageCount}`,
    `- **Target Storyboard Path**: \`data/${docIndex.slug}/storyboard.json\``,
    "",
    "Use Antigravity (zero API key) to synthesize `storyboard.json` from these crawled pages.",
    "Required `visualType` values: `title_card`, `concept_diagram`, `feature_grid`, `code_workflow`, `comparison_table`, `summary`.",
    "",
    "---",
    "",
  ];

  for (const page of docIndex.pages) {
    lines.push(`## ${page.title}`);
    lines.push(`- **URL**: ${page.url}`);
    lines.push(`- **Markdown**: \`${page.markdownFile}\``);
    if (page.description) {
      lines.push(`- **Description**: ${page.description}`);
    }
    if (page.headings.length > 0) {
      const topHeadings = page.headings
        .slice(0, 10)
        .map((h) => `${"#".repeat(h.level)} ${h.text}`)
        .join(" | ");
      lines.push(`- **Headings**: ${topHeadings}`);
    }
    const excerpt = page.rawText.slice(0, 450).replace(/\s+/g, " ").trim();
    if (excerpt) {
      lines.push(`- **Excerpt**: ${excerpt}${page.rawText.length > 450 ? "..." : ""}`);
    }
    lines.push("");
  }

  const briefPath = path.join(config.dataDir, "storyboard_brief.md");
  await fs.writeFile(briefPath, lines.join("\n"), "utf-8");
  return briefPath;
}
