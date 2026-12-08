import { describe, it, expect, beforeEach } from 'vitest';
import {
  useBestScore,
  isBetterScore,
  accuracyOf,
  STORAGE_PREFIX,
} from '../useBestScore.js';

const fixedNow = () => new Date('2026-12-07T12:00:00Z');

describe('accuracyOf', () => {
  it('calcula o % inteiro e trata total zero', () => {
    expect(accuracyOf({ success: 19, total: 19 })).toBe(100);
    expect(accuracyOf({ success: 15, total: 19 })).toBe(79);
    expect(accuracyOf({ success: 0, total: 0 })).toBe(0);
  });
});

describe('isBetterScore', () => {
  it('qualquer rodada válida vence a ausência de recorde', () => {
    expect(isBetterScore({ success: 1, total: 19, timeMs: 1 }, null)).toBe(true);
  });

  it('rodada sem respostas nunca é recorde', () => {
    expect(isBetterScore({ success: 0, total: 0, timeMs: 1 }, null)).toBe(false);
  });

  it('maior aproveitamento vence, mesmo mais lento', () => {
    expect(
      isBetterScore(
        { success: 19, total: 19, timeMs: 90_000 },
        { success: 18, total: 19, timeMs: 30_000 },
      ),
    ).toBe(true);
    expect(
      isBetterScore(
        { success: 18, total: 19, timeMs: 10_000 },
        { success: 19, total: 19, timeMs: 90_000 },
      ),
    ).toBe(false);
  });

  it('com o mesmo aproveitamento, menor tempo vence', () => {
    const current = { success: 19, total: 19, timeMs: 40_000 };
    expect(isBetterScore({ ...current, timeMs: 39_999 }, current)).toBe(true);
    expect(isBetterScore({ ...current, timeMs: 40_000 }, current)).toBe(false);
  });

  it('compara a fração exata, não o % arredondado', () => {
    // 20/21 = 95,24% e 19/20 = 95%: arredondados empatam em 95
    expect(
      isBetterScore(
        { success: 20, total: 21, timeMs: 99_000 },
        { success: 19, total: 20, timeMs: 1_000 },
      ),
    ).toBe(true);
  });
});

describe('useBestScore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('primeira rodada vira recorde e é salva', () => {
    const { submit, getBest } = useBestScore(localStorage, fixedNow);
    const r = submit('nota:leitura:sol', {
      success: 17,
      total: 19,
      timeMs: 45_123.7,
    });
    expect(r.isNewRecord).toBe(true);
    expect(r.previous).toBeNull();
    expect(getBest('nota:leitura:sol')).toEqual({
      success: 17,
      total: 19,
      timeMs: 45_124,
      date: '2026-12-07T12:00:00.000Z',
    });
  });

  it('persiste entre instâncias (como depois de recarregar a página)', () => {
    useBestScore(localStorage, fixedNow).submit('k', {
      success: 19,
      total: 19,
      timeMs: 30_000,
    });
    expect(useBestScore(localStorage).getBest('k')?.timeMs).toBe(30_000);
  });

  it('rodada pior não substitui o recorde e devolve o anterior', () => {
    const { submit, getBest } = useBestScore(localStorage, fixedNow);
    submit('k', { success: 19, total: 19, timeMs: 30_000 });
    const r = submit('k', { success: 19, total: 19, timeMs: 35_000 });
    expect(r.isNewRecord).toBe(false);
    expect(r.best.timeMs).toBe(30_000);
    expect(getBest('k')?.timeMs).toBe(30_000);
  });

  it('rodada melhor substitui e informa o recorde anterior', () => {
    const { submit } = useBestScore(localStorage, fixedNow);
    submit('k', { success: 18, total: 19, timeMs: 20_000 });
    const r = submit('k', { success: 19, total: 19, timeMs: 50_000 });
    expect(r.isNewRecord).toBe(true);
    expect(r.previous?.success).toBe(18);
    expect(r.best.success).toBe(19);
  });

  it('recordes são separados por chave (clave + modo)', () => {
    const { submit, getBest } = useBestScore(localStorage, fixedNow);
    submit('nota:leitura:sol', { success: 19, total: 19, timeMs: 30_000 });
    expect(getBest('nota:leitura:fa')).toBeNull();
    expect(localStorage.getItem(STORAGE_PREFIX + 'nota:leitura:sol')).not.toBeNull();
  });

  it('ignora valor corrompido no storage', () => {
    localStorage.setItem(STORAGE_PREFIX + 'k', '{não é json');
    const { getBest, submit } = useBestScore(localStorage, fixedNow);
    expect(getBest('k')).toBeNull();
    localStorage.setItem(STORAGE_PREFIX + 'k', JSON.stringify({ success: 'x' }));
    expect(getBest('k')).toBeNull();
    expect(submit('k', { success: 1, total: 2, timeMs: 1 }).isNewRecord).toBe(true);
  });

  it('funciona sem storage disponível (não persiste, não quebra)', () => {
    const { submit, getBest } = useBestScore(null, fixedNow);
    const r = submit('k', { success: 5, total: 19, timeMs: 1_000 });
    expect(r.isNewRecord).toBe(true);
    expect(getBest('k')).toBeNull();
  });

  it('não quebra se setItem lançar (cota cheia)', () => {
    const broken = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    } as unknown as Storage;
    const { submit } = useBestScore(broken, fixedNow);
    expect(() =>
      submit('k', { success: 5, total: 19, timeMs: 1_000 }),
    ).not.toThrow();
  });
});
