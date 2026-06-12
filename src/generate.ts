/**
 * R2.1 + R2.3 — design_generate(skill, system, brief)
 *
 * 根据 brief 生成 HTML 工件。注入 DESIGN.md token 为 CSS 变量。
 */

import { readFileSync, existsSync } from "fs";
import { join } from "path";

const SYSTEMS_DIR = join(__dirname, "..", "systems");
const SKILLS_DIR = join(__dirname, "..", "skills");

interface Brief {
  skill: string;
  system: string;
  title: string;
  sections: { heading: string; content_md: string; render_hint?: string }[];
  tokens_override?: Record<string, string>;
  lang?: "zh" | "en";
}

interface GenerateResult {
  html: string;
  system: string;
  skill: string;
}

function loadDesignTokens(system: string): Record<string, string> {
  const designPath = join(SYSTEMS_DIR, system, "DESIGN.md");
  if (!existsSync(designPath)) return {};

  const content = readFileSync(designPath, "utf-8");
  const tokens: Record<string, string> = {};

  const tokenSection = content.match(/##\s+Tokens?\s*\n([\s\S]*?)(?=\n##|\n$)/i);
  if (tokenSection) {
    const lines = tokenSection[1].split("\n");
    for (const line of lines) {
      const match = line.match(/^\s*[-*]\s+`?--?([\w-]+)`?\s*[:：]\s*`?([^`\n]+)`?/);
      if (match) tokens[match[1]] = match[2].trim();
    }
  }
  return tokens;
}

function tokensToCSS(tokens: Record<string, string>, overrides?: Record<string, string>): string {
  const merged = { ...tokens, ...overrides };
  const vars = Object.entries(merged)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join("\n");
  return `:root {\n${vars}\n}`;
}

function renderSections(sections: Brief["sections"]): string {
  return sections
    .map(
      (s) => `<section>
  <h2>${s.heading}</h2>
  <div class="content">${s.content_md}</div>
</section>`
    )
    .join("\n");
}

export function generate(brief: Brief): GenerateResult {
  const tokens = loadDesignTokens(brief.system);
  const css = tokensToCSS(tokens, brief.tokens_override);

  const html = `<!DOCTYPE html>
<html lang="${brief.lang || "zh"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${brief.title}</title>
  <style>
${css}
  body { font-family: var(--font-sans, system-ui); background: var(--bg-primary, #0a0a0a); color: var(--text-primary, #fafafa); }
  .content { max-width: 48rem; margin: 0 auto; padding: 2rem; }
  h1 { font-size: var(--heading-1, 2rem); }
  h2 { font-size: var(--heading-2, 1.5rem); border-bottom: 1px solid var(--border, #333); padding-bottom: 0.5rem; }
  section { margin-bottom: 2rem; }
  </style>
</head>
<body>
  <main class="content">
    <h1>${brief.title}</h1>
${renderSections(brief.sections)}
  </main>
</body>
</html>`;

  return { html, system: brief.system, skill: brief.skill };
}
