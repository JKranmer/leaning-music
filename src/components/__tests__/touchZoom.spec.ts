import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (rel: string): string =>
  readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

describe('toque no celular', () => {
  const css = read('../../assets/tailwind.css');
  const html = read('../../../index.html');

  it('toques rápidos não disparam zoom por toque duplo (touch-action: manipulation no html)', () => {
    expect(css).toMatch(/html\s*\{[^}]*touch-action:\s*manipulation/);
  });

  it('botões não selecionam texto com toques repetidos', () => {
    expect(css).toMatch(/button\s*\{[^}]*user-select:\s*none/);
  });

  it('o zoom de pinça continua permitido (viewport sem user-scalable=no nem maximum-scale)', () => {
    const viewport = html.match(/<meta name="viewport" content="([^"]*)"/)?.[1] ?? '';
    expect(viewport).toContain('width=device-width');
    expect(viewport).not.toMatch(/user-scalable\s*=\s*(no|0)/);
    expect(viewport).not.toMatch(/maximum-scale/);
  });
});
