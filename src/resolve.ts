/**
 * R1 — design_resolve(keywords)
 *
 * 解析用户风格描述，匹配已有设计系统。
 */

import { readdirSync, readFileSync, existsSync } from "fs";
import { join } from "path";

const SYSTEMS_DIR = join(__dirname, "..", "systems");

interface DesignSystem {
  name: string;
  description: string;
  keywords: string[];
}

interface ResolveResult {
  system: string;
  description: string;
  matchScore: number;
}

function loadSystems(): DesignSystem[] {
  const systems: DesignSystem[] = [];
  if (!existsSync(SYSTEMS_DIR)) return systems;

  for (const dir of readdirSync(SYSTEMS_DIR)) {
    const designPath = join(SYSTEMS_DIR, dir, "DESIGN.md");
    if (!existsSync(designPath)) continue;

    const content = readFileSync(designPath, "utf-8");
    const titleMatch = content.match(/^#\s+(.+)/m);
    const descMatch = content.match(/^>\s+(.+)/m);
    const keywordsMatch = content.match(/keywords?:\s*(.+)/i);

    systems.push({
      name: dir,
      description: descMatch?.[1] || titleMatch?.[1] || dir,
      keywords: keywordsMatch
        ? keywordsMatch[1].split(/[,，、\s]+/).filter(Boolean)
        : [dir],
    });
  }
  return systems;
}

export function resolve(keywords: string | string[]): ResolveResult[] {
  const queryTerms = Array.isArray(keywords)
    ? keywords
    : keywords.split(/[,，、\s]+/).filter(Boolean);
  const systems = loadSystems();

  const results: ResolveResult[] = systems
    .map((sys) => {
      let score = 0;
      for (const q of queryTerms) {
        const ql = q.toLowerCase();
        if (sys.name.toLowerCase().includes(ql)) score += 3;
        if (sys.description.toLowerCase().includes(ql)) score += 2;
        for (const k of sys.keywords) {
          if (k.toLowerCase().includes(ql)) score += 1;
        }
      }
      return { system: sys.name, description: sys.description, matchScore: score };
    })
    .filter((r) => r.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore);

  return results;
}
