import { describe, it, expect } from 'vitest';
import { generate } from '../src/generate.js';

describe('generate — R2 HTML artifact generation', () => {
  it('generates valid HTML with title', () => {
    const result = generate({
      skill: 'web-page',
      system: 'polar-tech',
      title: 'Test Page',
      sections: [{ heading: 'Hello', content_md: 'World' }],
    });
    expect(result.html).toContain('<!DOCTYPE html>');
    expect(result.html).toContain('<title>Test Page</title>');
    expect(result.html).toContain('<h1>Test Page</h1>');
    expect(result.system).toBe('polar-tech');
    expect(result.skill).toBe('web-page');
  });

  it('injects CSS variables from DESIGN.md tokens', () => {
    const result = generate({
      skill: 'web-page',
      system: 'polar-tech',
      title: 'Token Test',
      sections: [],
    });
    expect(result.html).toContain(':root');
  });

  it('renders multiple sections', () => {
    const result = generate({
      skill: 'doc',
      system: 'polar-soft',
      title: 'Multi Section',
      sections: [
        { heading: 'Section A', content_md: 'Content A' },
        { heading: 'Section B', content_md: 'Content B' },
      ],
    });
    expect(result.html).toContain('<h2>Section A</h2>');
    expect(result.html).toContain('<h2>Section B</h2>');
  });

  it('applies tokens_override', () => {
    const result = generate({
      skill: 'web-page',
      system: 'polar-tech',
      title: 'Override',
      sections: [],
      tokens_override: { 'custom-var': '#ff0000' },
    });
    expect(result.html).toContain('--custom-var: #ff0000');
  });

  it('uses lang attribute', () => {
    const result = generate({
      skill: 'web-page',
      system: 'polar-tech',
      title: 'English',
      sections: [],
      lang: 'en',
    });
    expect(result.html).toContain('lang="en"');
  });

  it('handles unknown system gracefully', () => {
    const result = generate({
      skill: 'web-page',
      system: 'nonexistent-system',
      title: 'Fallback',
      sections: [{ heading: 'Test', content_md: 'Content' }],
    });
    expect(result.html).toContain('<!DOCTYPE html>');
    expect(result.html).toContain('Fallback');
  });
});
