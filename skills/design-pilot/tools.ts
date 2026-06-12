/**
 * PolarDesign Pilot Tools
 *
 * 自主巡航工具，由 PolarPilot 领取执行。
 * 沙箱内操作可自主完成，沙箱外操作需要审批。
 */

import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, '..', '..');

interface ToolHandler {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

async function handleDerive(args: Record<string, unknown>): Promise<unknown> {
  const systemName = String(args.system_name ?? '');
  if (!systemName) return { error: 'system_name is required' };

  const polarisorRoot = join(ROOT, '..');
  const odSystems = join(polarisorRoot, 'PolarClaw', 'reference', 'open-design', 'design-systems');
  const sourcePath = join(odSystems, systemName, 'DESIGN.md');

  if (!existsSync(sourcePath)) {
    const available = existsSync(odSystems)
      ? readdirSync(odSystems, { withFileTypes: true })
          .filter(d => d.isDirectory())
          .map(d => d.name)
          .slice(0, 20)
      : [];
    return {
      error: `设计系统 "${systemName}" 在 open-design 参考库中不存在`,
      available_sample: available,
    };
  }

  const targetDir = join(ROOT, 'systems', systemName);
  const targetPath = join(targetDir, 'DESIGN.md');

  if (existsSync(targetPath)) {
    return { status: 'already_exists', path: targetPath };
  }

  mkdirSync(targetDir, { recursive: true });
  copyFileSync(sourcePath, targetPath);

  return {
    status: 'derived',
    source: sourcePath,
    target: targetPath,
    sandbox: 'in',
  };
}

async function handleUpstreamSync(_args: Record<string, unknown>): Promise<unknown> {
  const polarisorRoot = join(ROOT, '..');
  const odPath = join(polarisorRoot, 'PolarClaw', 'reference', 'open-design');

  if (!existsSync(join(odPath, '.git'))) {
    return { error: 'open-design submodule not found' };
  }

  try {
    execSync('git fetch origin', { cwd: odPath, timeout: 30000 });

    const localHead = execSync('git rev-parse HEAD', { cwd: odPath }).toString().trim();
    const remoteHead = execSync('git rev-parse origin/main', { cwd: odPath }).toString().trim();

    if (localHead === remoteHead) {
      return { status: 'up_to_date', head: localHead.substring(0, 8) };
    }

    const diffOutput = execSync(`git diff --stat ${localHead}..${remoteHead}`, { cwd: odPath }).toString();

    return {
      status: 'updates_available',
      local_head: localHead.substring(0, 8),
      remote_head: remoteHead.substring(0, 8),
      changes: diffOutput,
      sandbox: 'in',
    };
  } catch (err) {
    return { error: `upstream sync failed: ${err instanceof Error ? err.message : String(err)}` };
  }
}

async function handleQualityAudit(_args: Record<string, unknown>): Promise<unknown> {
  const systemsDir = join(ROOT, 'systems');
  if (!existsSync(systemsDir)) return { error: 'systems/ directory not found' };

  const REQUIRED_SECTIONS = [
    'Visual Theme', 'Color Palette', 'Typography Rules',
    'Spacing System', 'Component Patterns',
  ];

  const AI_INDIGO = ['#6366f1', '#4f46e5', '#4338ca', '#3730a3', '#8b5cf6', '#7c3aed', '#a855f7'];

  const results: Array<{ system: string; score: number; issues: string[] }> = [];

  for (const sys of readdirSync(systemsDir, { withFileTypes: true })) {
    if (!sys.isDirectory()) continue;

    const designPath = join(systemsDir, sys.name, 'DESIGN.md');
    if (!existsSync(designPath)) {
      results.push({ system: sys.name, score: 0, issues: ['Missing DESIGN.md'] });
      continue;
    }

    const content = readFileSync(designPath, 'utf-8');
    const issues: string[] = [];
    let score = 0;

    for (const section of REQUIRED_SECTIONS) {
      if (content.includes(section)) {
        score += 2;
      } else {
        issues.push(`Missing section: ${section}`);
      }
    }

    const hasDemo = existsSync(join(systemsDir, sys.name, 'demo', 'index.html'));
    if (hasDemo) score += 1;
    else issues.push('No demo HTML');

    for (const indigo of AI_INDIGO) {
      if (content.toLowerCase().includes(indigo)) {
        issues.push(`Uses AI-default indigo: ${indigo}`);
        score -= 1;
      }
    }

    results.push({ system: sys.name, score, issues });
  }

  results.sort((a, b) => b.score - a.score);
  return { audit: results, total_systems: results.length, sandbox: 'in' };
}

export const designPilotTools: ToolHandler[] = [
  {
    name: 'design_derive',
    description: '【沙箱内】从 open-design 参考库中派生设计系统到 PolarDesign。读取参考库的 DESIGN.md 并复制到 systems/ 目录。',
    parameters: {
      type: 'object',
      properties: {
        system_name: {
          type: 'string',
          description: '要派生的设计系统名称（对应 open-design/design-systems/ 下的目录名）',
        },
      },
      required: ['system_name'],
    },
    handler: handleDerive,
  },
  {
    name: 'design_upstream_sync',
    description: '【沙箱内】检查 open-design 上游仓库是否有更新。返回更新状态和变更摘要。',
    parameters: {
      type: 'object',
      properties: {},
    },
    handler: handleUpstreamSync,
  },
  {
    name: 'design_quality_audit',
    description: '【沙箱内】对所有已导入的设计系统执行质量审计。检查必需章节、Demo 可用性、AI 默认色重叠。',
    parameters: {
      type: 'object',
      properties: {},
    },
    handler: handleQualityAudit,
  },
];

export default designPilotTools;
