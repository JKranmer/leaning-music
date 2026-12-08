import { describe, it, expect } from 'vitest';
import { useChords } from '../useChords.js';
import { useSequencyNotes } from '../useSequencyNotes.js';

describe('useChords: estado por instância (C4)', () => {
  it('sem storage, cada instância começa com Sol, sem cifra e intervalo aleatório', () => {
    const a = useChords(null);
    a.setClave('fa');
    a.toggleCifra();
    a.toggleIntervalFilter();
    const b = useChords(null);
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

describe('preferências lembradas (U1)', () => {
  it('useChords: clave, cifra e filtro voltam na próxima instância', () => {
    const a = useChords();
    a.setClave('do');
    a.toggleCifra();
    a.toggleIntervalFilter();
    a.toggleIntervalFilter();
    const b = useChords();
    expect(b.typeClave.value.value).toBe('do');
    expect(b.isCifra.value).toBe(true);
    expect(b.intervalFilterLabel.value).toBe('3ª');
    expect(b.currentInterval.value.name).toBe('3ª');
  });

  it('useChords: clave desconhecida é ignorada', () => {
    const a = useChords();
    a.setClave('lua');
    expect(a.typeClave.value.value).toBe('sol');
  });

  it('useSequencyNotes: clave, cifra, dificuldade e estado voltam', () => {
    const a = useSequencyNotes();
    a.setClave('fa');
    a.setClave('lua');
    a.toggleCifra();
    a.toggleDifficulty();
    a.toggleChordState();
    const b = useSequencyNotes();
    expect(b.typeClave.value.value).toBe('fa');
    expect(b.isCifra.value).toBe(true);
    expect(b.currentDifficulty.value.value).toBe('medium');
    expect(b.currentChordState.value.value).toBe('fundamental');
  });

  it('useSequencyNotes: dificuldade e estado dão a volta na lista', () => {
    const s = useSequencyNotes(null);
    s.toggleDifficulty();
    s.toggleDifficulty();
    expect(s.currentDifficulty.value.text).toBe('Fácil');
    const estados: string[] = [];
    for (let i = 0; i < 3; i++) {
      s.toggleChordState();
      estados.push(s.currentChordState.value.text);
    }
    expect(estados).toEqual(['Fundamental', 'Inversão', 'Todos']);
  });
});
