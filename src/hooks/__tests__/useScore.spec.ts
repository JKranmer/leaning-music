import { describe, it, expect } from 'vitest';
import { useScore } from '../useScore.js';

describe('useScore', () => {
  it('começa zerado', () => {
    const { score } = useScore();
    expect(score.value).toEqual({ success: 0, error: 0 });
  });

  it('conta acertos e erros separadamente', () => {
    const { score, updateScore } = useScore();
    updateScore(true);
    updateScore(true);
    updateScore(false);
    expect(score.value).toEqual({ success: 2, error: 1 });
  });

  it('resetScore zera acertos e erros', () => {
    const { score, updateScore, resetScore } = useScore();
    updateScore(true);
    updateScore(false);
    resetScore();
    expect(score.value).toEqual({ success: 0, error: 0 });
  });

  it('cada chamada tem placar independente', () => {
    const a = useScore();
    const b = useScore();
    a.updateScore(true);
    expect(b.score.value).toEqual({ success: 0, error: 0 });
  });
});
