/**
 * PolarDesign Skill Tools
 *
 * 导出 IToolHandler[] 供 PolarClaw Skill Loader 动态加载。
 * Agent 通过 skill_search("设计") → skill_activate("design") 激活。
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, '..', '..');

const SYSTEMS_DIR = join(ROOT, 'systems');

interface ToolHandler {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

// ─── Keyword → System mapping ───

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
  'linear-app': ['linear', '项目管理', 'issue', 'tracker', '极简暗色', '紫色'],
  'cursor': ['cursor', '编辑器', 'IDE', '暖色', '代码', 'editor'],
  'stripe': ['stripe', '支付', '金融', '蓝色', 'payment', 'fintech'],
  'airbnb': ['airbnb', '旅行', '住宿', '粉色', 'travel', 'marketplace'],
  'notion': ['notion', '笔记', '文档', '知识库', 'wiki', 'docs'],
  'vercel': ['vercel', '部署', '前端', '黑白', 'deploy', 'hosting'],
  'figma': ['figma', '设计工具', '协作', '紫色', 'design tool'],
  'github': ['github', '代码', '仓库', '开源', 'code', 'repository'],
  'apple': ['apple', '苹果', '高端', '优雅', 'premium', 'elegant'],
  'supabase': ['supabase', '数据库', 'backend', '绿色', 'database'],
  'shadcn': ['shadcn', '组件库', 'component', 'radix', 'ui library'],
  'raycast': ['raycast', '效率', 'launcher', '工具', 'productivity'],
  'framer': ['framer', '动效', 'motion', '交互', 'animation'],
  'minimal': ['minimal', '极简', '纯净', '少即是多', 'clean'],
  'editorial': ['editorial', '杂志', '出版', '排版', 'magazine', 'publication'],
};

// ─── Anti-AI-Slop constants ───

const AI_DEFAULT_INDIGO = [
  '#6366f1', '#4f46e5', '#4338ca', '#3730a3',
  '#8b5cf6', '#7c3aed', '#a855f7',
];

const EMOJI_ICONS = ['✨', '🚀', '🎯', '⚡', '🔥', '💡', '🌟', '💪', '🎉'];

const FILLER_PATTERNS = [
  /lorem ipsum/i, /feature (one|two|three|1|2|3)/i,
  /功能(一|二|三|1|2|3)/, /placeholder text/i, /示例文本/,
];

const FAKE_METRICS = [
  /\d+[×x]\s*(faster|更快|效率)/i,
  /99\.9+%\s*(uptime|可用)/i,
];

// ─── Tool: design_resolve ───

async function handleResolve(args: Record<string, unknown>): Promise<unknown> {
  const desc = String(args.style_description ?? '');
  const descLower = desc.toLowerCase();

  const systemDirs = existsSync(SYSTEMS_DIR)
    ? readdirSync(SYSTEMS_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)
    : [];

  const results = systemDirs
    .map(name => {
      const keywords = KEYWORD_MAP[name] ?? [];
      let score = 0;
      for (const kw of keywords) {
        if (descLower.includes(kw.toLowerCase())) score += kw.length > 2 ? 2 : 1;
      }

      const designPath = join(SYSTEMS_DIR, name, 'DESIGN.md');
      const demoPath = join(SYSTEMS_DIR, name, 'demo', 'index.html');
      const hasDemo = existsSync(demoPath);

      return { system: name, score, designPath, hasDemo, demoPath: hasDemo ? demoPath : null };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    matches: results,
    instruction: '请向用户展示匹配的设计系统，让用户选择后再读取对应的 DESIGN.md 文件。',
  };
}

// ─── Tool: design_critique ───

async function handleCritique(args: Record<string, unknown>): Promise<unknown> {
  const html = String(args.html ?? '');
  const issues: Array<{ level: string; rule: string; message: string }> = [];

  for (const indigo of AI_DEFAULT_INDIGO) {
    if (html.toLowerCase().includes(indigo)) {
      issues.push({ level: 'P0', rule: 'no-default-indigo', message: `默认 Tailwind indigo ${indigo}` });
    }
  }

  for (const emoji of EMOJI_ICONS) {
    if (html.includes(emoji)) {
      issues.push({ level: 'P0', rule: 'no-emoji-icons', message: `Emoji "${emoji}" 用作图标` });
    }
  }

  for (const p of FILLER_PATTERNS) {
    if (p.test(html)) {
      issues.push({ level: 'P0', rule: 'no-filler-copy', message: `填充文案 (${p.source})` });
    }
  }

  for (const p of FAKE_METRICS) {
    if (p.test(html)) {
      issues.push({ level: 'P0', rule: 'no-fake-metrics', message: '虚构指标' });
    }
  }

  if (/linear-gradient.*(?:purple|indigo).*(?:blue|cyan|pink)/i.test(html)) {
    issues.push({ level: 'P0', rule: 'no-trust-gradient', message: '双色信任渐变' });
  }

  const accentCount = (html.match(/var\(--accent\)/g) || []).length;
  if (accentCount > 6) {
    issues.push({ level: 'P1', rule: 'accent-overuse', message: `--accent 使用 ${accentCount} 次（上限 6）` });
  }

  const p0 = issues.filter(i => i.level === 'P0').length;
  const p1 = issues.filter(i => i.level === 'P1').length;

  return {
    pass: p0 === 0,
    summary: p0 === 0
      ? `通过 ✅ (${p1} P1 建议)`
      : `阻断 ❌ (${p0} P0 必须修复, ${p1} P1)`,
    issues,
  };
}

// ─── Export ───

export const designTools: ToolHandler[] = [
  {
    name: 'design_resolve',
    description: '根据用户的风格描述（如"简洁暗色"、"信息密度高"）匹配 PolarDesign 设计系统，返回候选列表。用户选择后再读取对应的 DESIGN.md。',
    parameters: {
      type: 'object',
      properties: {
        style_description: {
          type: 'string',
          description: '用户的风格描述，中英文均可',
        },
      },
      required: ['style_description'],
    },
    handler: handleResolve,
  },
  {
    name: 'design_critique',
    description: 'Anti-AI-Slop 质检。对 HTML 代码执行 P0/P1 规则检查（禁默认 indigo、禁 emoji 图标、禁填充文案、禁虚构指标等）。P0 违规阻断输出。',
    parameters: {
      type: 'object',
      properties: {
        html: {
          type: 'string',
          description: '待检查的 HTML 代码',
        },
      },
      required: ['html'],
    },
    handler: handleCritique,
  },
];

export default designTools;
