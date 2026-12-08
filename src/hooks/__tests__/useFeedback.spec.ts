import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { effectScope } from 'vue';
import {
  useFeedback,
  FEEDBACK_DURATION,
  ERROR_VIBRATION,
} from '../useFeedback.js';

const mockReducedMotion = (reduce: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: reduce && query.includes('reduce'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
};

describe('useFeedback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockReducedMotion(false);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('aplica a cor de acerto e apaga após a duração', () => {
    const { classFeedback, lastResult, processFeedback } = useFeedback();
    processFeedback(true);
    expect(classFeedback.value).toBe('bg-teal-950');
    expect(lastResult.value).toBe('success');
    vi.advanceTimersByTime(FEEDBACK_DURATION - 1);
    expect(classFeedback.value).toBe('bg-teal-950');
    vi.advanceTimersByTime(1);
    expect(classFeedback.value).toBe('');
    expect(lastResult.value).toBeNull();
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

  it('anuncia o resultado em texto, com a nota certa no erro', () => {
    const { announcement, processFeedback } = useFeedback();
    processFeedback(true);
    expect(announcement.value.trim()).toBe('Acertou');
    processFeedback(false, 'Dó');
    expect(announcement.value.trim()).toBe('Errou, era Dó');
    processFeedback(false);
    expect(announcement.value.trim()).toBe('Errou');
  });

  it('texto repetido muda a string para o leitor de tela anunciar de novo', () => {
    const { announcement, processFeedback } = useFeedback();
    processFeedback(true);
    const first = announcement.value;
    processFeedback(true);
    expect(announcement.value).not.toBe(first);
    expect(announcement.value.trim()).toBe(first.trim());
  });

  it('vibra só no erro, quando o navegador suporta', () => {
    const vibrateSpy = vi.fn();
    vi.stubGlobal('navigator', { ...navigator, vibrate: vibrateSpy });
    const { processFeedback } = useFeedback();
    processFeedback(true);
    expect(vibrateSpy).not.toHaveBeenCalled();
    processFeedback(false, 'Ré');
    expect(vibrateSpy).toHaveBeenCalledWith(ERROR_VIBRATION);
  });

  it('não quebra sem navigator.vibrate', () => {
    vi.stubGlobal('navigator', { userAgent: 'test' });
    const { processFeedback } = useFeedback();
    expect(() => processFeedback(false)).not.toThrow();
  });

  it('com prefers-reduced-motion troca o flash de tela por borda na pauta', () => {
    mockReducedMotion(true);
    const { classFeedback, staffFeedbackClass, processFeedback } =
      useFeedback();
    processFeedback(false);
    expect(classFeedback.value).toBe('');
    expect(staffFeedbackClass.value).toContain('ring-rose-400');
    vi.advanceTimersByTime(FEEDBACK_DURATION);
    expect(staffFeedbackClass.value).toBe('');
  });

  it('sem reduced-motion não aplica a borda na pauta', () => {
    const { staffFeedbackClass, processFeedback } = useFeedback();
    processFeedback(true);
    expect(staffFeedbackClass.value).toBe('');
  });

  it('resetFeedback limpa tudo', () => {
    const { lastResult, announcement, processFeedback, resetFeedback } =
      useFeedback();
    processFeedback(false, 'Mi');
    resetFeedback();
    expect(lastResult.value).toBeNull();
    expect(announcement.value).toBe('');
    expect(vi.getTimerCount()).toBe(0);
  });
});
