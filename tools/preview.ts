/**
 * design_preview — preview artifact writer
 *
 * The HTTP listener is a separate PolarProcess-managed service. Library calls
 * only write artifacts and return their managed preview URL.
 */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const DEFAULT_PREVIEW_DIR = join(__dirname, '..', 'gallery', '.preview');
export const DEFAULT_PREVIEW_BASE_URL = 'http://127.0.0.1:7700';

export interface PreviewArtifactOptions {
  previewDir?: string;
  baseUrl?: string;
}

function validateArtifactName(name: string): void {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name) || name === '..') {
    throw new Error(`invalid preview artifact name: ${name}`);
  }
}

export function writePreviewArtifact(
  name: string,
  html: string,
  options: PreviewArtifactOptions = {},
): string {
  validateArtifactName(name);
  const previewDir = options.previewDir ?? DEFAULT_PREVIEW_DIR;
  const baseUrl = (options.baseUrl ?? process.env.POLARDESIGN_PREVIEW_URL ?? DEFAULT_PREVIEW_BASE_URL)
    .replace(/\/$/, '');

  if (!existsSync(previewDir)) {
    mkdirSync(previewDir, { recursive: true });
  }
  writeFileSync(join(previewDir, `${name}.html`), html, 'utf8');
  return `${baseUrl}/${encodeURIComponent(name)}`;
}

/** @deprecated The listener must be started by PolarProcess. */
export function startPreviewServer(_port?: number): never {
  throw new Error(
    'PolarDesign preview is managed by PolarProcess; start service polardesign-preview instead',
  );
}

export function addPreview(name: string, html: string): string {
  return writePreviewArtifact(name, html);
}

export const toolDefinition = {
  name: 'design_preview',
  description: '将 HTML 工件写入 PolarProcess 托管的本地预览服务，返回可访问 URL。',
  parameters: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: '预览工件名称',
      },
      html: {
        type: 'string',
        description: 'HTML 代码',
      },
    },
    required: ['name', 'html'],
  },
};
