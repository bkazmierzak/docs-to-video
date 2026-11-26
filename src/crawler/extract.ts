import * as cheerio from "cheerio";
import TurndownService from "turndown";
import type { DocCodeBlock, DocHeading } from "../schemas/index.js";

export interface ExtractedDocContent {
  title: string;
  description?: string;
  headings: DocHeading[];
  codeBlocks: DocCodeBlock[];
  rawText: string;
  markdown: string;
  links: string[];
}

const CHROME_SELECTORS = [
  "nav",
  "header",
  "footer",
  "aside",
  "script",
  "style",
  "noscript",
  "svg",
  "iframe",
  ".sidebar",
  ".toc",
  ".table-of-contents",
  ".breadcrumb",
  ".breadcrumbs",
  ".edit-link",
  ".edit-page-link",
  ".feedback",
  ".feedback-section",
  "#feedback-widget",
  "#docs-navbar",
  "#docs-sidebar",
  "#right-sidebar",
  "[role='navigation']",
  "[aria-label='Breadcrumb']",
  "[aria-label='Table of contents']",
  ".monaco-editor-background",
  ".copy-button",
  "button",
];

function createTurndownService(): TurndownService {
  const td = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
  });

  td.addRule("fencedCodeBlock", {
    filter: (node) =>
      node.nodeName === "PRE" &&
      Boolean(node.querySelector("code") || node.textContent?.trim()),
    replacement: (_content, node) => {
      const pre = node as HTMLElement;
      const codeEl = pre.querySelector("code");
      const className =
        (codeEl?.getAttribute("class") || "") + " " + (pre.getAttribute("class") || "");
      const langMatch = className.match(/language-([a-zA-Z0-9_+-]+)/);
      const lang = langMatch?.[1] || "";
      const text = (codeEl?.textContent ?? pre.textContent ?? "").replace(/\n+$/, "");
      return `\n\n\`\`\`${lang}\n${text}\n\`\`\`\n\n`;
    },
  });

  return td;
}

const turndown = createTurndownService();

export function normalizeDocUrl(rawHref: string, baseUrl: string): string | null {
  try {
    const resolved = new URL(rawHref, baseUrl);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
      return null;
    }
    resolved.hash = "";
    resolved.search = "";
    if (resolved.pathname.length > 1 && resolved.pathname.endsWith("/")) {
      resolved.pathname = resolved.pathname.slice(0, -1);
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

const IGNORED_EXTENSIONS = [
  ".md",
  ".png",
  ".jpg",
  ".jpeg",
  ".svg",
  ".gif",
  ".webp",
  ".pdf",
  ".zip",
  ".json",
];

export function isAllowedDocUrl(
  candidateUrl: string,
  rootOrigin: string,
  allowedPathPrefix: string
): boolean {
  try {
    const parsed = new URL(candidateUrl);
    if (parsed.origin !== rootOrigin) return false;

    const lowerPath = parsed.pathname.toLowerCase();
    if (IGNORED_EXTENSIONS.some((ext) => lowerPath.endsWith(ext))) {
      return false;
    }

    const cleanPrefix =
      allowedPathPrefix.length > 1 && allowedPathPrefix.endsWith("/")
        ? allowedPathPrefix.slice(0, -1)
        : allowedPathPrefix;

    if (cleanPrefix === "/") return true;
    return (
      parsed.pathname === cleanPrefix ||
      parsed.pathname.startsWith(`${cleanPrefix}/`)
    );
  } catch {
    return false;
  }
}

export function extractDocContent(
  html: string,
  pageUrl: string,
  rootOrigin: string,
  allowedPathPrefix: string
): ExtractedDocContent {
  const $ = cheerio.load(html);

  // 1. Collect all candidate links BEFORE removing navigation/sidebars
  const linkSet = new Set<string>();
  $("a[href]").each((_idx, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    const normalized = normalizeDocUrl(href, pageUrl);
    if (normalized && isAllowedDocUrl(normalized, rootOrigin, allowedPathPrefix)) {
      linkSet.add(normalized);
    }
  });

  const metaDesc =
    $('meta[name="description"]').attr("content")?.trim() ||
    $('meta[property="og:description"]').attr("content")?.trim() ||
    undefined;

  const docTitleAttr = $("title").first().text().trim();

  // 2. Locate main content root, fallback to body
  const candidateContainers = [
    "main",
    "article",
    "#main-doc-content",
    ".body",
    "[role='main']",
  ];
  const matchedSelector =
    candidateContainers.find((selector) => {
      const found = $(selector).first();
      return found.length > 0 && found.text().trim().length > 120;
    }) ?? "body";
  const $contentRoot = $(matchedSelector).first();

  // Clone so stripping chrome doesn't affect anything outside
  const $clean = cheerio.load($contentRoot.html() || "");
  for (const selector of CHROME_SELECTORS) {
    $clean(selector).remove();
  }

  const h1Text = $clean("h1").first().text().trim();
  const title =
    h1Text ||
    docTitleAttr.replace(/\s*\|\s*Visual Studio Code.*$/i, "").trim() ||
    pageUrl;

  const headings: DocHeading[] = [];
  $clean("h1, h2, h3, h4").each((_idx, el) => {
    const tag = el.tagName?.toLowerCase() || "h2";
    const level = Number.parseInt(tag.replace("h", ""), 10) || 2;
    const text = $clean(el).text().replace(/\s+/g, " ").trim();
    const id = $clean(el).attr("id")?.trim();
    if (text) {
      headings.push({ level, text, ...(id ? { id } : {}) });
    }
  });

  const codeBlocks: DocCodeBlock[] = [];
  $clean("pre").each((_idx, el) => {
    const $pre = $clean(el);
    const $code = $pre.find("code").first();
    const classStr =
      ($code.attr("class") || "") + " " + ($pre.attr("class") || "");
    const langMatch = classStr.match(/language-([a-zA-Z0-9_+-]+)/);
    const language = langMatch?.[1] || "text";
    const code = ($code.length ? $code.text() : $pre.text()).trim();
    if (code.length > 0) {
      codeBlocks.push({ language, code });
    }
  });

  const cleanHtml = $clean.html() || "";
  const markdown = turndown
    .turndown(cleanHtml)
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const rawText = $clean("body")
    .text()
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return {
    title,
    description: metaDesc,
    headings,
    codeBlocks,
    rawText,
    markdown,
    links: Array.from(linkSet).sort(),
  };
}
