import { describe, it, expect } from 'vitest';
import { designCritique } from '../tools/critique.js';

describe('designCritique — R3 Anti-AI-Slop lint', () => {
  it('passes clean HTML', () => {
    const result = designCritique(`
      <html><head><style>:root { --accent: #3b82f6; }</style></head>
      <body><h1>Clean Page</h1><p>Real content here.</p></body></html>
    `);
    expect(result.pass).toBe(true);
    expect(result.p0Count).toBe(0);
  });

  it('detects default Tailwind indigo (P0)', () => {
    const result = designCritique('<div style="color: #6366f1">Hello</div>');
    expect(result.pass).toBe(false);
    expect(result.p0Count).toBeGreaterThan(0);
    expect(result.issues.some(i => i.rule === 'no-default-indigo')).toBe(true);
  });

  it('detects emoji icons (P0)', () => {
    const result = designCritique('<div>Features ✨ Fast ⚡ Reliable 🚀</div>');
    expect(result.pass).toBe(false);
    expect(result.issues.some(i => i.rule === 'no-emoji-icons')).toBe(true);
  });

  it('detects filler copy (P0)', () => {
    const result = designCritique('<p>Lorem ipsum dolor sit amet</p>');
    expect(result.pass).toBe(false);
    expect(result.issues.some(i => i.rule === 'no-filler-copy')).toBe(true);
  });

  it('detects fake metrics (P0)', () => {
    const result = designCritique('<p>10x faster development</p>');
    expect(result.pass).toBe(false);
    expect(result.issues.some(i => i.rule === 'no-fake-metrics')).toBe(true);
  });

  it('detects placeholder CDNs (P1)', () => {
    const result = designCritique('<img src="https://unsplash.com/photo.jpg">');
    expect(result.p1Count).toBeGreaterThan(0);
    expect(result.issues.some(i => i.rule === 'no-placeholder-cdn')).toBe(true);
  });

  it('detects excessive accent usage (P1)', () => {
    const html = Array(8).fill('<span style="color: var(--accent)">x</span>').join('');
    const result = designCritique(html);
    expect(result.issues.some(i => i.rule === 'accent-overuse')).toBe(true);
  });

  it('provides summary string', () => {
    const clean = designCritique('<div>OK</div>');
    expect(clean.summary).toContain('通过');

    const dirty = designCritique('<div>✨ Feature One</div>');
    expect(dirty.summary).toContain('阻断');
  });
});
