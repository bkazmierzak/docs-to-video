import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import type { PipelineConfig } from "../config.js";
import { DocIndexSchema, type DocIndex, type DocPage } from "../schemas/index.js";
import { extractDocContent, normalizeDocUrl } from "./extract.js";

function pageIdFromPath(urlPath: string, prefix: string): string {
  const cleanPrefix = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
  let relative = urlPath;
  if (cleanPrefix && cleanPrefix !== "/" && urlPath.startsWith(cleanPrefix)) {
    relative = urlPath.slice(cleanPrefix.length);
  }
  const slug = relative
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return slug || "index";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildFrontmatter(page: DocPage): string {
  const safeTitle = page.title.replace(/"/g, '\\"');
  return [
    "---",
    `id: ${page.id}`,
    `title: "${safeTitle}"`,
    `url: ${page.url}`,
    `path: ${page.path}`,
    `crawledAt: ${page.crawledAt}`,
    "---",
    "",
  ].join("\n");
}

export async function runCrawler(config: PipelineConfig): Promise<DocIndex> {
  const rootNormalized = normalizeDocUrl(config.sourceUrl, config.sourceUrl);
  if (!rootNormalized) {
    throw new Error(`Invalid source URL: ${config.sourceUrl}`);
  }
  const rootOrigin = new URL(rootNormalized).origin;

  const docsDir = path.join(config.dataDir, "docs");
  await fs.mkdir(docsDir, { recursive: true });

  const visited = new Set<string>();
  const queued = new Set<string>([rootNormalized]);
  const queue: string[] = [rootNormalized];
  const pages: DocPage[] = [];
  const usedIds = new Map<string, number>();

  console.log(`\n[crawl] Starting crawl from ${rootNormalized}`);
  console.log(`[crawl] Allowed path prefix: ${config.allowedPathPrefix}`);
  console.log(`[crawl] Max pages: ${config.maxPages}, delay: ${config.delayMs}ms`);

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      userAgent:
        "docs-to-video-crawler/1.0 (+https://github.com/local/docs-to-video)",
    });
    const page = await context.newPage();

    while (queue.length > 0 && pages.length < config.maxPages) {
      const currentUrl = queue.shift()!;
      if (visited.has(currentUrl)) continue;
      visited.add(currentUrl);

      if (pages.length > 0 && config.delayMs > 0) {
        await sleep(config.delayMs);
      }

      console.log(
        `[crawl] (${pages.length + 1}/${config.maxPages}) Fetching ${currentUrl}`
      );

      try {
        const response = await page.goto(currentUrl, {
          waitUntil: "domcontentloaded",
          timeout: 30000,
        });

        if (!response) {
          console.warn(`[crawl] Skipping ${currentUrl}: no response`);
          continue;
        }
        const status = response.status();
        if (status === 403 || status === 429) {
          console.warn(
            `[crawl] Rate limited / blocked (HTTP ${status}) on ${currentUrl}; stopping further requests to respect site limits.`
          );
          break;
        }
        if (status >= 400) {
          console.warn(`[crawl] Skipping ${currentUrl}: HTTP ${status}`);
          continue;
        }

        // Allow minor client-side rendering settle
        await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});

        const html = await page.content();
        const extracted = extractDocContent(
          html,
          currentUrl,
          rootOrigin,
          config.allowedPathPrefix
        );

        const urlPath = new URL(currentUrl).pathname;
        const baseId = pageIdFromPath(urlPath, config.allowedPathPrefix);
        const count = (usedIds.get(baseId) ?? 0) + 1;
        usedIds.set(baseId, count);
        const id = count === 1 ? baseId : `${baseId}-${count}`;

        const markdownRelPath = `docs/${id}.md`;
        const markdownAbsPath = path.join(config.dataDir, markdownRelPath);
        const crawledAt = new Date().toISOString();

        const docPage: DocPage = {
          id,
          url: currentUrl,
          path: urlPath,
          title: extracted.title,
          ...(extracted.description ? { description: extracted.description } : {}),
          headings: extracted.headings,
          codeBlocks: extracted.codeBlocks,
          rawText: extracted.rawText,
          markdownFile: markdownRelPath,
          links: extracted.links,
          crawledAt,
        };

        const mdContent = `${buildFrontmatter(docPage)}${extracted.markdown}\n`;
        await fs.writeFile(markdownAbsPath, mdContent, "utf-8");
        pages.push(docPage);

        for (const link of extracted.links) {
          if (!visited.has(link) && !queued.has(link)) {
            queued.add(link);
            queue.push(link);
          }
        }
      } catch (err) {
        console.warn(
          `[crawl] Error on ${currentUrl}:`,
          err instanceof Error ? err.message : String(err)
        );
      }
    }
  } finally {
    await browser.close();
  }

  const docIndex = DocIndexSchema.parse({
    schemaVersion: "1.0",
    slug: config.slug,
    sourceUrl: rootNormalized,
    allowedPathPrefix: config.allowedPathPrefix,
    crawledAt: new Date().toISOString(),
    pageCount: pages.length,
    pages,
  });

  const indexPath = path.join(config.dataDir, "doc_index.json");
  await fs.writeFile(indexPath, JSON.stringify(docIndex, null, 2), "utf-8");

  console.log(
    `[crawl] Complete: ${docIndex.pageCount} pages saved to ${indexPath}\n`
  );
  return docIndex;
}
