import { describe, it, expect } from 'vitest';
import { resolve } from '../src/resolve.js';

describe('resolve — R1 design system keyword matching', () => {
  it('resolves "tech" to polar-tech', () => {
    const results = resolve('tech');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]!.system).toBe('polar-tech');
  });

  it('resolves "soft" to polar-soft', () => {
    const results = resolve('soft');
    expect(results.length).toBeGreaterThan(0);
    const names = results.map(r => r.system);
    expect(names).toContain('polar-soft');
  });

  it('resolves "minimal" to systems with minimal keyword', () => {
    const results = resolve('minimal');
    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(r.matchScore).toBeGreaterThan(0);
    }
  });

  it('returns empty for nonsense input', () => {
    const results = resolve('xyznonexistent12345');
    expect(results).toEqual([]);
  });

  it('accepts array input', () => {
    const results = resolve(['dark', 'tech']);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]!.matchScore).toBeGreaterThan(1);
  });

  it('returns results sorted by matchScore descending', () => {
    const results = resolve('design');
    for (let i = 1; i < results.length; i++) {
      expect(results[i]!.matchScore).toBeLessThanOrEqual(results[i - 1]!.matchScore);
    }
  });
});
