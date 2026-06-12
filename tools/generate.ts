/**
 * design_generate — 按 Skill + DESIGN.md 约束生成 HTML 工件
 *
 * 组合 Skill 模板 + 设计系统 token → 注入 CSS 变量 → 返回 HTML + 预览 URL。
 * 实际生成由 Agent（LLM）执行，本工具提供上下文装配和后处理。
 */

import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { designCritique } from './critique.js';
import {
  buildDocReportHtml,
  parseWikiMarkdown,
  type BriefSection,
  type BriefMeta,
} from './render-doc-report.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface GenerateInput {
  skill: string;
  system: string;
  brief: string;
  inputs?: Record<string, unknown>;
}

interface GenerateContext {
  designMd: string;
  skillMd: string;
  craftRules: string[];
  brief: string;
  inputs: Record<string, unknown>;
}

interface GenerateResult {
  context: GenerateContext;
  outputPath: string;
  previewUrl: string;
  /** doc/report skill 已 deterministic 渲染时 = true（HTML 已写入 outputPath） */
  rendered?: boolean;
  /** doc/report skill 渲染产出的 HTML 字符串（同时也会写入 outputPath） */
  html?: string;
  critique?: ReturnType<typeof designCritique>;
}

const ROOT = join(__dirname, '..');
const SYSTEMS_DIR = join(ROOT, 'systems');
const SKILLS_DIR = join(ROOT, 'skills');
const CRAFT_DIR = join(ROOT, 'craft');
const OUTPUT_DIR = join(ROOT, 'gallery', '.output');

function resolveSkillPath(skill: string): string | null {
  // Accept both "doc/report" (full path per brief.schema.json) and "report" (leaf only)
  if (skill.includes('/')) {
    const directPath = join(SKILLS_DIR, skill, 'SKILL.md');
    if (existsSync(directPath)) return directPath;
  }
  const categories = ['web', 'deck', 'doc', 'media'];
  for (const cat of categories) {
    const path = join(SKILLS_DIR, cat, skill, 'SKILL.md');
    if (existsSync(path)) return path;
  }
  return null;
}

function loadCraftRules(): string[] {
  const rules: string[] = [];
  for (const file of ['anti-ai-slop.md', 'typography.md', 'color.md']) {
    const path = join(CRAFT_DIR, file);
    if (existsSync(path)) {
      rules.push(readFileSync(path, 'utf-8'));
    }
  }
  return rules;
}

export function designGenerate(input: GenerateInput): GenerateResult {
  const systemPath = join(SYSTEMS_DIR, input.system, 'DESIGN.md');
  if (!existsSync(systemPath)) {
    throw new Error(`设计系统 "${input.system}" 不存在`);
  }

  const skillPath = resolveSkillPath(input.skill);
  if (!skillPath) {
    throw new Error(`Skill "${input.skill}" 不存在`);
  }

  const designMd = readFileSync(systemPath, 'utf-8');
  const skillMd = readFileSync(skillPath, 'utf-8');
  const craftRules = loadCraftRules();

  const context: GenerateContext = {
    designMd,
    skillMd,
    craftRules,
    brief: input.brief,
    inputs: input.inputs ?? {},
  };

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const outputName = `${input.skill.replace(/\//g, '-')}-${input.system}-${Date.now()}`;
  const outputPath = join(OUTPUT_DIR, `${outputName}.html`);

  // doc/report 走 deterministic 模板渲染（Pandoc 范式）。
  // 输入约定：inputs.title (string, required), inputs.sections (BriefSection[]) 或
  // inputs.manuscript_path (string，单 wiki/markdown 文件路径)，inputs.meta (BriefMeta?)。
  if (input.skill === 'doc/report') {
    const userInputs = (input.inputs ?? {}) as Record<string, unknown>;

    let title = String(userInputs.title || '').trim();
    let sections: BriefSection[] = [];
    let meta: BriefMeta = (userInputs.meta as BriefMeta | undefined) ?? {};

    if (Array.isArray(userInputs.sections) && userInputs.sections.length > 0) {
      sections = userInputs.sections as BriefSection[];
    } else if (typeof userInputs.manuscript_path === 'string') {
      const mpath = userInputs.manuscript_path;
      if (!existsSync(mpath)) {
        throw new Error(`doc/report: manuscript_path 不存在 — ${mpath}`);
      }
      const md = readFileSync(mpath, 'utf-8');
      const parsed = parseWikiMarkdown(md);
      title = title || parsed.title;
      sections = parsed.sections;
      meta = { ...parsed.meta, ...meta };
    } else {
      throw new Error(
        'doc/report: inputs 缺字段 — 需提供 inputs.sections 或 inputs.manuscript_path'
      );
    }

    if (!title) title = '未命名报告';
    if (sections.length === 0) {
      throw new Error('doc/report: sections 为空，无法生成');
    }

    const lang = (userInputs.lang as 'zh' | 'en' | undefined) ?? 'zh';
    const html = buildDocReportHtml({
      title,
      sections,
      meta,
      tokens_override: userInputs.tokens_override as Record<string, string> | undefined,
      lang,
      toc: typeof userInputs.toc === 'boolean' ? (userInputs.toc as boolean) : undefined,
      system: input.system,
    });

    writeFileSync(outputPath, html, 'utf-8');
    const critique = designCritique(html);

    return {
      context,
      outputPath,
      previewUrl: `/preview/${outputName}`,
      rendered: true,
      html,
      critique,
    };
  }

  return {
    context,
    outputPath,
    previewUrl: `/preview/${outputName}`,
  };
}

export function postProcess(outputPath: string, html: string): ReturnType<typeof designCritique> {
  writeFileSync(outputPath, html, 'utf-8');
  return designCritique(html);
}

export const toolDefinition = {
  name: 'design_generate',
  description: '按 Skill + 设计系统生成 HTML 工件。返回生成上下文（DESIGN.md + SKILL.md + Craft 规则）供 Agent 使用，生成后自动执行 critique lint。',
  parameters: {
    type: 'object',
    properties: {
      skill: {
        type: 'string',
        description: 'Skill 名称，如 "dashboard"、"tech-sharing"、"report"',
      },
      system: {
        type: 'string',
        description: '设计系统名称，如 "polar-tech"、"polar-soft"、"polar-dense"',
      },
      brief: {
        type: 'string',
        description: '用户的简要需求描述',
      },
      inputs: {
        type: 'object',
        description: '可选的 Skill 参数（如 kpi_count、slide_count 等）',
      },
    },
    required: ['skill', 'system', 'brief'],
  },
};
