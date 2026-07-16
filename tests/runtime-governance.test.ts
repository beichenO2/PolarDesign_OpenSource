import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

describe('runtime governance contract', () => {
  test('launcher claims the declared port and stays in the foreground', () => {
    const launcher = readFileSync(resolve(root, 'Start/start.sh'), 'utf8');
    expect(launcher).toContain('source "$HOME/Polarisor/Agent_core/scripts/port-claim.sh"');
    expect(launcher).toContain('claim_port "polardesign-preview" "PolarDesign" 7700');
    expect(launcher).toContain('exec node dist/preview-server.js');
    expect(launcher).not.toMatch(/\bnohup\b|\bpkill\b|\bkillall\b|\bkill\s|&\s*$/m);
    expect(launcher).not.toContain('.pid');
  });

  test('SSoT matches the launcher and health endpoint', () => {
    const polaris = JSON.parse(readFileSync(resolve(root, 'polaris.json'), 'utf8'));
    expect(polaris.service_management).toMatchObject({
      service_id: 'polardesign-preview',
      start_command: 'bash Start/start.sh',
      preferred_port: 7700,
      health_endpoint: 'http://127.0.0.1:7700/health',
      auto_start: false,
    });
  });
});
