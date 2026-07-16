import { afterEach, describe, expect, test } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Server } from 'node:http';
import { createPreviewServer } from '../tools/preview-server.js';
import { startPreviewServer, writePreviewArtifact } from '../tools/preview.js';

const tempDirs: string[] = [];
const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(servers.splice(0).map(server => new Promise<void>((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  })));
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

async function startFixture(): Promise<{ baseUrl: string; previewDir: string }> {
  const previewDir = mkdtempSync(join(tmpdir(), 'polardesign-preview-'));
  tempDirs.push(previewDir);
  writeFileSync(join(previewDir, 'report.html'), '<html><body>Report</body></html>', 'utf8');

  const server = createPreviewServer({ previewDir });
  servers.push(server);
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('missing test address');
  return { baseUrl: `http://127.0.0.1:${address.port}`, previewDir };
}

describe('managed preview server', () => {
  test('serves a health endpoint', async () => {
    const { baseUrl } = await startFixture();
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, service: 'polardesign-preview' });
  });

  test('builds the index from preview files', async () => {
    const { baseUrl } = await startFixture();
    const response = await fetch(baseUrl);
    expect(await response.text()).toContain('/report');
  });

  test('serves an artifact and injects live reload', async () => {
    const { baseUrl } = await startFixture();
    const response = await fetch(`${baseUrl}/report`);
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('Report');
    expect(html).toContain('location.reload()');
  });

  test('returns 404 for a missing artifact', async () => {
    const { baseUrl } = await startFixture();
    const response = await fetch(`${baseUrl}/missing`);
    expect(response.status).toBe(404);
  });

  test('rejects path traversal', async () => {
    const { baseUrl } = await startFixture();
    const response = await fetch(`${baseUrl}/%2e%2e%2fpackage.json`);
    expect(response.status).toBe(400);
  });

  test('writes artifacts without starting an embedded listener', () => {
    const previewDir = mkdtempSync(join(tmpdir(), 'polardesign-preview-write-'));
    tempDirs.push(previewDir);
    const url = writePreviewArtifact('dashboard', '<html></html>', {
      previewDir,
      baseUrl: 'http://127.0.0.1:7700',
    });
    expect(url).toBe('http://127.0.0.1:7700/dashboard');
    expect(() => startPreviewServer()).toThrow(/PolarProcess/);
  });
});
