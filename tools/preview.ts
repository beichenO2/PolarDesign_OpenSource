/**
 * design_preview — 本地预览服务
 *
 * 将 HTML 工件托管在本地 HTTP 服务上，返回可访问的 URL。
 * 支持热更新：写入新版本后浏览器自动刷新。
 */

import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const ROOT = join(__dirname, '..');
const PREVIEW_DIR = join(ROOT, 'gallery', '.preview');
const DEFAULT_PORT = 7700;

let server: ReturnType<typeof createServer> | null = null;
const artifacts = new Map<string, string>();

function ensurePreviewDir() {
  if (!existsSync(PREVIEW_DIR)) {
    mkdirSync(PREVIEW_DIR, { recursive: true });
  }
}

function handleRequest(req: IncomingMessage, res: ServerResponse) {
  const url = req.url ?? '/';

  if (url === '/' || url === '/index.html') {
    const index = generateIndexPage();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(index);
    return;
  }

  const name = url.replace(/^\//, '').replace(/\.html$/, '');
  const html = artifacts.get(name);

  if (html) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(injectLiveReload(html));
    return;
  }

  const filePath = join(PREVIEW_DIR, `${name}.html`);
  if (existsSync(filePath)) {
    const content = readFileSync(filePath, 'utf-8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(injectLiveReload(content));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
}

function injectLiveReload(html: string): string {
  const script = `<script>
    let lastCheck = Date.now();
    setInterval(async () => {
      try {
        const r = await fetch(location.href, { method: 'HEAD' });
        const modified = r.headers.get('x-modified');
        if (modified && parseInt(modified) > lastCheck) {
          lastCheck = Date.now();
          location.reload();
        }
      } catch {}
    }, 1000);
  </script>`;
  return html.replace('</body>', `${script}\n</body>`);
}

function generateIndexPage(): string {
  const items = Array.from(artifacts.keys())
    .map(name => `<li><a href="/${name}">${name}</a></li>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>PolarDesign Preview</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; background: #0c0d10; color: #f0f1f3; padding: 40px; }
    h1 { font-size: 28px; font-weight: 600; letter-spacing: -0.01em; }
    ul { list-style: none; padding: 0; }
    li { margin: 8px 0; }
    a { color: #3b82f6; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .empty { color: #6b7080; }
  </style>
</head>
<body>
  <h1>PolarDesign Preview</h1>
  ${items.length ? `<ul>${items}</ul>` : '<p class="empty">暂无预览工件。通过 design_generate 生成后自动出现。</p>'}
</body>
</html>`;
}

export function startPreviewServer(port = DEFAULT_PORT): string {
  if (server) return `http://localhost:${port}`;

  ensurePreviewDir();
  server = createServer(handleRequest);
  server.listen(port);
  return `http://localhost:${port}`;
}

export function addPreview(name: string, html: string): string {
  ensurePreviewDir();
  artifacts.set(name, html);
  writeFileSync(join(PREVIEW_DIR, `${name}.html`), html, 'utf-8');
  const port = DEFAULT_PORT;
  return `http://localhost:${port}/${name}`;
}

export const toolDefinition = {
  name: 'design_preview',
  description: '将 HTML 工件托管在本地预览服务上，返回可访问的 URL。支持热更新。',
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
