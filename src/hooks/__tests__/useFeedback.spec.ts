import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { effectScope } from 'vue';
import { useFeedback, FEEDBACK_DURATION } from '../useFeedback.js';

describe('useFeedback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('aplica a cor de acerto e apaga após a duração', () => {
    const { classFeedback, processFeedback } = useFeedback();
    processFeedback(true);
    expect(classFeedback.value).toBe('bg-teal-950');
    vi.advanceTimersByTime(FEEDBACK_DURATION - 1);
    expect(classFeedback.value).toBe('bg-teal-950');
    vi.advanceTimersByTime(1);
    expect(classFeedback.value).toBe('');
  });

  it('aplica a cor de erro', () => {
    const { classFeedback, processFeedback } = useFeedback();
    processFeedback(false);
    expect(classFeedback.value).toBe('bg-rose-950');
  });

  it('resposta seguida não é apagada pelo timeout da anterior', () => {
    const { classFeedback, processFeedback } = useFeedback();
    processFeedback(true);
    vi.advanceTimersByTime(FEEDBACK_DURATION - 50);
    processFeedback(false);
    // o timeout do primeiro feedback venceria aqui
    vi.advanceTimersByTime(60);
    expect(classFeedback.value).toBe('bg-rose-950');
    vi.advanceTimersByTime(FEEDBACK_DURATION - 60);
    expect(classFeedback.value).toBe('');
  });

  it('mantém só um timeout pendente', () => {
    const { processFeedback } = useFeedback();
    processFeedback(true);
    processFeedback(false);
    processFeedback(true);
    expect(vi.getTimerCount()).toBe(1);
  });

  it('cancela o timeout pendente quando o escopo é descartado', () => {
    const scope = effectScope();
    const feedback = scope.run(() => useFeedback())!;
    feedback.processFeedback(true);
    scope.stop();
    expect(vi.getTimerCount()).toBe(0);
  });
});
