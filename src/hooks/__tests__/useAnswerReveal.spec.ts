import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useAnswerReveal, REVEAL_DURATION } from '../useAnswerReveal.js';

describe('useAnswerReveal', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('começa sem nota revelada', () => {
    const { revealedIndex, revealedName } = useAnswerReveal();
    expect(revealedIndex.value).toBeNull();
    expect(revealedName.value).toBe('');
  });

  it('revela a nota certa durante o tempo definido', () => {
    const { revealedIndex, revealedName, reveal } = useAnswerReveal();
    reveal(0);
    expect(revealedIndex.value).toBe(0);
    expect(revealedName.value).toBe('Dó');
    vi.advanceTimersByTime(REVEAL_DURATION - 1);
    expect(revealedName.value).toBe('Dó');
    vi.advanceTimersByTime(1);
    expect(revealedIndex.value).toBeNull();
  });

  it('um novo erro substitui o anterior e reinicia o prazo', () => {
    const { revealedName, reveal } = useAnswerReveal();
    reveal(0);
    vi.advanceTimersByTime(REVEAL_DURATION - 100);
    reveal(3);
    vi.advanceTimersByTime(200);
    expect(revealedName.value).toBe('Fá');
    vi.advanceTimersByTime(REVEAL_DURATION);
    expect(revealedName.value).toBe('');
  });

  it('ignora índice inválido e clear apaga na hora', () => {
    const { revealedIndex, reveal, clear } = useAnswerReveal();
    reveal(-1);
    expect(revealedIndex.value).toBeNull();
    reveal(5);
    clear();
    expect(revealedIndex.value).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});
