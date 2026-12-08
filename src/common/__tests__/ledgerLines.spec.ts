import { describe, it, expect } from 'vitest';
import { chordLedgerClass } from '../ledgerLines.js';

describe('chordLedgerClass', () => {
  it('sem posições ou dentro da pauta não tem linha suplementar', () => {
    expect(chordLedgerClass([])).toBe('');
    expect(chordLedgerClass([-23, 0, 49, 108])).toBe('');
  });

  it('122 (logo abaixo da 1ª linha inferior) pede só a 1ª linha', () => {
    expect(chordLedgerClass([86, 109, 122])).toBe('out bottom');
  });

  it('134 e 146 pedem a 2ª linha inferior', () => {
    expect(chordLedgerClass([109, 134])).toBe('out bottom second_line');
    expect(chordLedgerClass([146])).toBe('out bottom second_line');
  });

  it('acima: -35 pede a 1ª linha, -60 pede a 2ª', () => {
    expect(chordLedgerClass([-35, 0])).toBe('out top');
    expect(chordLedgerClass([-47])).toBe('out top');
    expect(chordLedgerClass([-60, -35])).toBe('out top second_line');
  });

  it('acima e abaixo ao mesmo tempo', () => {
    expect(chordLedgerClass([-35, 109])).toBe('out top bottom');
  });

  it('usa os mesmos limites das notas isoladas', () => {
    // espelha useGameState.classOutPauta para uma nota só
    const nota = (p: number) => {
      let res = '';
      if (p < -23) {
        res = 'out top';
        if (p < -47) res += ' second_line';
      } else if (p > 108) res = 'out bottom';
      if (p > 122) res += ' second_line';
      return res;
    };
    for (const p of [-72, -60, -47, -35, -23, 0, 98, 109, 122, 134, 146]) {
      expect(chordLedgerClass([p])).toBe(nota(p));
    }
  });
});
