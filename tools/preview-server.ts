/** PolarProcess-owned HTTP server for PolarDesign preview artifacts. */

import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { DEFAULT_PREVIEW_DIR } from './preview.js';

export interface PreviewServerOptions {
  previewDir?: string;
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
  return html.includes('</body>') ? html.replace('</body>', `${script}\n</body>`) : `${html}\n${script}`;
}

function listArtifacts(previewDir: string): string[] {
  if (!existsSync(previewDir)) return [];
  return readdirSync(previewDir)
    .filter(file => file.endsWith('.html'))
    .map(file => file.slice(0, -5))
    .sort();
}

function generateIndexPage(previewDir: string): string {
  const items = listArtifacts(previewDir)
    .map(name => `<li><a href="/${encodeURIComponent(name)}">${name}</a></li>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>PolarDesign Preview</title></head>
<body>
  <h1>PolarDesign Preview</h1>
  ${items ? `<ul>${items}</ul>` : '<p>暂无预览工件。</p>'}
</body>
</html>`;
}

function send(res: ServerResponse, status: number, body: string, contentType: string): void {
  res.writeHead(status, { 'Content-Type': contentType });
  res.end(body);
}

function handleRequest(previewDir: string, req: IncomingMessage, res: ServerResponse): void {
  const rawPath = (req.url ?? '/').split('?', 1)[0];
  let pathname: string;
  try {
    pathname = decodeURIComponent(rawPath);
  } catch {
    send(res, 400, 'Bad request', 'text/plain; charset=utf-8');
    return;
  }

  if (pathname === '/health') {
    send(res, 200, JSON.stringify({ ok: true, service: 'polardesign-preview' }), 'application/json');
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    send(res, 200, generateIndexPage(previewDir), 'text/html; charset=utf-8');
    return;
  }

  const name = pathname.replace(/^\//, '').replace(/\.html$/, '');
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name) || name === '..') {
    send(res, 400, 'Bad request', 'text/plain; charset=utf-8');
    return;
  }

  const filePath = join(previewDir, `${name}.html`);
  if (!existsSync(filePath)) {
    send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    return;
  }

  const modified = Math.floor(statSync(filePath).mtimeMs).toString();
  if (req.method === 'HEAD') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'x-modified': modified });
    res.end();
    return;
  }

  const html = injectLiveReload(readFileSync(filePath, 'utf8'));
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'x-modified': modified });
  res.end(html);
}

export function createPreviewServer(options: PreviewServerOptions = {}): Server {
  const previewDir = options.previewDir ?? DEFAULT_PREVIEW_DIR;
  return createServer((req, res) => handleRequest(previewDir, req, res));
}

function main(): void {
  const port = Number.parseInt(process.env.PORT ?? '', 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be provided by the PolarPort launcher');
  }

  const server = createPreviewServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`[PolarDesign] preview listening on http://127.0.0.1:${port}`);
  });
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
