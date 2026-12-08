import { describe, it, expect } from 'vitest';
import { useChords } from '../useChords.js';

describe('useChords: estado por instância (C4)', () => {
  it('cada instância começa com Sol, sem cifra e intervalo aleatório', () => {
    const a = useChords();
    a.setClave('fa');
    a.toggleCifra();
    a.toggleIntervalFilter();
    const b = useChords();
    expect(b.typeClave.value.value).toBe('sol');
    expect(b.isCifra.value).toBe(false);
    expect(b.intervalFilterLabel.value).toBe('Aleatório');
    // a primeira instância não foi afetada pela segunda
    expect(a.typeClave.value.value).toBe('fa');
    expect(a.isCifra.value).toBe(true);
    expect(a.intervalFilterLabel.value).toBe('2ª');
  });

  it('o filtro de intervalo percorre 2ª a 7ª e volta a Aleatório', () => {
    const c = useChords();
    const rotulos: string[] = [];
    for (let i = 0; i < 7; i++) {
      c.toggleIntervalFilter();
      rotulos.push(c.intervalFilterLabel.value);
      if (c.intervalFilterLabel.value !== 'Aleatório') {
        expect(c.currentInterval.value.name).toBe(c.intervalFilterLabel.value);
      }
    }
    expect(rotulos).toEqual(['2ª', '3ª', '4ª', '5ª', '6ª', '7ª', 'Aleatório']);
  });
});
