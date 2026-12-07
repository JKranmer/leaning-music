import { describe, it, expect, vi, afterEach } from 'vitest';
import { useNoteName } from '../useNoteName.js';

describe('useNoteName', () => {
  const { getNoteName } = useNoteName();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['sol', 61, 'G4'],
    ['sol', 0, 'E5'],
    ['fa', 12, 'F3'],
    ['do', 12, 'C4'],
    ['do-line-3', 37, 'C4'],
    ['do-line-3', -23, 'A4'],
    ['do-line-3', -35, 'B4'],
    ['do-line-3', -47, 'C5'],
  ])('clave %s, posição %i -> %s', (clave, posicao, esperado) => {
    expect(getNoteName(posicao, clave)).toBe(esperado);
  });

  it('trata a posição 0 como válida (não como ausente)', () => {
    expect(getNoteName(0, 'fa')).toBe('G3');
  });

  it('retorna vazio sem posição', () => {
    expect(getNoteName(undefined, 'sol')).toBe('');
  });

  it('retorna vazio para posição fora da pauta', () => {
    expect(getNoteName(999, 'sol')).toBe('');
  });

  it('retorna vazio e avisa para clave desconhecida', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(getNoteName(61, 'tabla')).toBe('');
    expect(warn).toHaveBeenCalledOnce();
  });
});
