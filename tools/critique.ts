/**
 * design_critique — Anti-AI-Slop lint 检查
 *
 * 对 HTML 工件执行 P0/P1/P2 规则检查，返回结构化报告。
 */

export interface LintIssue {
  level: 'P0' | 'P1' | 'P2';
  rule: string;
  message: string;
  line?: number;
}

export interface CritiqueResult {
  pass: boolean;
  p0Count: number;
  p1Count: number;
  p2Count: number;
  issues: LintIssue[];
  summary: string;
}

const AI_DEFAULT_INDIGO = [
  '#6366f1', '#4f46e5', '#4338ca', '#3730a3',
  '#8b5cf6', '#7c3aed', '#a855f7',
];

const EMOJI_ICONS = ['✨', '🚀', '🎯', '⚡', '🔥', '💡', '🌟', '💪', '🎉'];

const PLACEHOLDER_CDNS = [
  'unsplash.com', 'placehold.co', 'placekitten.com', 'picsum.photos',
];

const FILLER_PATTERNS = [
  /lorem ipsum/i,
  /feature (one|two|three|1|2|3)/i,
  /功能(一|二|三|1|2|3)/,
  /placeholder text/i,
  /sample content/i,
  /示例文本/,
  /占位文字/,
];

const FAKE_METRICS = [
  /\d+[×x]\s*(faster|更快|效率)/i,
  /99\.9+%\s*(uptime|可用)/i,
  /\d+[×x]\s*(more productive|生产力)/i,
];

export function designCritique(html: string): CritiqueResult {
  const issues: LintIssue[] = [];
  const htmlLower = html.toLowerCase();

  // P0-1: Default Tailwind indigo as accent
  for (const indigo of AI_DEFAULT_INDIGO) {
    if (htmlLower.includes(indigo)) {
      issues.push({
        level: 'P0',
        rule: 'no-default-indigo',
        message: `检测到默认 Tailwind indigo 色 ${indigo}。使用 DESIGN.md 中的 --accent。`,
      });
    }
  }

  // P0-2: Trust gradient (purple-blue, indigo-pink)
  if (/linear-gradient.*(?:purple|indigo|#[56][\da-f]{5}).*(?:blue|cyan|pink|#[0-9a-f]{6})/i.test(html)) {
    issues.push({
      level: 'P0',
      rule: 'no-trust-gradient',
      message: 'Hero 区域检测到双色"信任"渐变。使用纯色底 + 排版。',
    });
  }

  // P0-3: Emoji as feature icons
  for (const emoji of EMOJI_ICONS) {
    if (html.includes(emoji)) {
      issues.push({
        level: 'P0',
        rule: 'no-emoji-icons',
        message: `检测到 emoji "${emoji}" 用作图标。使用 1.5px 单线 SVG。`,
      });
    }
  }

  // P0-5: Rounded card + colored left border
  if (/border-radius.*border-left.*(?:solid|#|rgb)/is.test(html) ||
      /rounded.*border-l-/i.test(html)) {
    issues.push({
      level: 'P0',
      rule: 'no-card-left-border',
      message: '检测到圆角卡片 + 彩色左边框（AI 仪表盘典型模式）。',
    });
  }

  // P0-6: Invented metrics
  for (const pattern of FAKE_METRICS) {
    if (pattern.test(html)) {
      issues.push({
        level: 'P0',
        rule: 'no-fake-metrics',
        message: '检测到虚构指标。使用真实数据源或标注占位符。',
      });
    }
  }

  // P0-7: Filler copy
  for (const pattern of FILLER_PATTERNS) {
    if (pattern.test(html)) {
      issues.push({
        level: 'P0',
        rule: 'no-filler-copy',
        message: `检测到填充文案 (${pattern.source})。`,
      });
    }
  }

  // P1: Placeholder CDNs
  for (const cdn of PLACEHOLDER_CDNS) {
    if (htmlLower.includes(cdn)) {
      issues.push({
        level: 'P1',
        rule: 'no-placeholder-cdn',
        message: `检测到外部占位图 CDN: ${cdn}。`,
      });
    }
  }

  // P1: Excessive accent usage
  const accentCount = (html.match(/var\(--accent\)/g) || []).length;
  if (accentCount > 6) {
    issues.push({
      level: 'P1',
      rule: 'accent-overuse',
      message: `--accent 使用了 ${accentCount} 次（上限 6）。每屏可见使用控制在 2 次。`,
    });
  }

  // P1: Excessive raw hex values outside :root
  const rootMatch = html.match(/:root\s*\{[^}]*\}/s);
  const nonRootHtml = rootMatch ? html.replace(rootMatch[0], '') : html;
  const rawHexCount = (nonRootHtml.match(/#[0-9a-fA-F]{6}/g) || []).length;
  if (rawHexCount > 12) {
    issues.push({
      level: 'P1',
      rule: 'token-not-honored',
      message: `:root 外有 ${rawHexCount} 个裸 hex 值（上限 12）。使用 CSS 变量。`,
    });
  }

  const p0Count = issues.filter(i => i.level === 'P0').length;
  const p1Count = issues.filter(i => i.level === 'P1').length;
  const p2Count = issues.filter(i => i.level === 'P2').length;

  return {
    pass: p0Count === 0,
    p0Count,
    p1Count,
    p2Count,
    issues,
    summary: p0Count === 0
      ? `通过 ✅ (${p1Count} P1, ${p2Count} P2 建议)`
      : `阻断 ❌ (${p0Count} P0 必须修复, ${p1Count} P1, ${p2Count} P2)`,
  };
}

export const toolDefinition = {
  name: 'design_critique',
  description: 'Anti-AI-Slop lint 检查。对 HTML 工件执行 P0/P1/P2 规则检查。P0 违规阻断输出。',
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
};
