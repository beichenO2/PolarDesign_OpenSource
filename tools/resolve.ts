/**
 * design_resolve — 风格关键词 → 匹配设计系统 + Demo 链接
 *
 * Agent 调用入口。用户提供自然语言风格描述，返回匹配的设计系统列表。
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface DesignSystem {
  name: string;
  description: string;
  category: string;
  keywords: string[];
  demoUrl: string;
  previewColors: string[];
}

interface ResolveResult {
  system: string;
  description: string;
  score: number;
  demoUrl: string;
  previewColors: string[];
}

const KEYWORD_MAP: Record<string, string[]> = {
  'polar-tech': [
    '简洁', '精准', '技术', '暗色', '深色', '黑色', '科技', '开发者',
    'tech', 'minimal', 'dark', 'utility', 'developer', 'clean', 'precise',
    '专业', '工具', '极简',
  ],
  'polar-soft': [
    '温暖', '柔和', '舒适', '亮色', '浅色', '白色', '友好', '温馨',
    'warm', 'soft', 'friendly', 'light', 'cozy', 'approachable',
    '生活', '消费', '社交',
  ],
  'polar-dense': [
    '密集', '信息量大', '功能齐全', '数据', '紧凑', '高密度', '监控',
    'dense', 'data', 'compact', 'information-rich', 'analytics',
    '运营', '交易', '报表', '仪表盘',
  ],
};

const SYSTEMS_DIR = join(__dirname, '..', 'systems');

function loadSystem(name: string): DesignSystem | null {
  const designPath = join(SYSTEMS_DIR, name, 'DESIGN.md');
  if (!existsSync(designPath)) return null;

  const content = readFileSync(designPath, 'utf-8');

  const descMatch = content.match(/^> .*?\n> (.*?)$/m);
  const categoryMatch = content.match(/^> Category: (.*)$/m);
  const keywordsMatch = content.match(/^> Keywords: (.*)$/m);

  const colorMatches = content.match(/`(#[0-9a-fA-F]{6})`/g) || [];
  const previewColors = colorMatches.slice(0, 4).map((c: string) => c.replace(/`/g, ''));

  return {
    name,
    description: descMatch?.[1] ?? '',
    category: categoryMatch?.[1] ?? '',
    keywords: keywordsMatch?.[1]?.split(/[,，]\s*/) ?? [],
    demoUrl: `/demo/${name}`,
    previewColors,
  };
}

function computeScore(query: string, systemName: string): number {
  const keywords = KEYWORD_MAP[systemName] ?? [];
  const queryLower = query.toLowerCase();
  let score = 0;

  for (const kw of keywords) {
    if (queryLower.includes(kw.toLowerCase())) {
      score += kw.length > 2 ? 2 : 1;
    }
  }

  return score;
}

export function designResolve(styleDescription: string): ResolveResult[] {
  const systemDirs = readdirSync(SYSTEMS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  const results: ResolveResult[] = [];

  for (const sysName of systemDirs) {
    const sys = loadSystem(sysName);
    if (!sys) continue;

    const score = computeScore(styleDescription, sysName);

    if (score > 0 || systemDirs.length <= 5) {
      results.push({
        system: sys.name,
        description: sys.description,
        score,
        demoUrl: sys.demoUrl,
        previewColors: sys.previewColors,
      });
    }
  }

  results.sort((a, b) => b.score - a.score);

  return results.slice(0, 3);
}

export const toolDefinition = {
  name: 'design_resolve',
  description: '根据风格关键词匹配设计系统，返回候选列表和 Demo 链接。用户选择后才进入生成流程。',
  parameters: {
    type: 'object',
    properties: {
      style_description: {
        type: 'string',
        description: '用户的风格描述，中英文均可。如："简洁暗色风格"、"信息密度高的仪表盘"',
      },
    },
    required: ['style_description'],
  },
};
