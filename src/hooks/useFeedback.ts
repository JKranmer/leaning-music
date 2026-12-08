import { ref, computed, getCurrentScope, onScopeDispose } from 'vue';

export const FEEDBACK_DURATION = 400; // ms
export const ERROR_VIBRATION = 80; // ms

export type FeedbackResult = 'success' | 'error' | null;

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const vibrate = (ms: number): void => {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  ) {
    navigator.vibrate(ms);
  }
};

export const useFeedback = () => {
  /** Resultado da última resposta enquanto o retorno está visível. */
  const lastResult = ref<FeedbackResult>(null);
  /** Texto para a região aria-live (fica até a próxima resposta). */
  const announcement = ref('');
  const reducedMotion = ref(false);
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let toggle = false;

  const clearPending = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  /** Cor de fundo da tela inteira (desligada com prefers-reduced-motion). */
  const classFeedback = computed(() => {
    if (!lastResult.value || reducedMotion.value) return '';
    return lastResult.value === 'success' ? 'bg-teal-950' : 'bg-rose-950';
  });

  /** Borda discreta na área da pauta, usada no lugar do flash de tela. */
  const staffFeedbackClass = computed(() => {
    if (!lastResult.value || !reducedMotion.value) return '';
    return lastResult.value === 'success'
      ? 'ring-4 ring-teal-400'
      : 'ring-4 ring-rose-400';
  });

  const processFeedback = (isCorrect: boolean, correctName?: string): void => {
    // Uma resposta nova cancela o apagamento agendado pela anterior,
    // senão o timeout antigo apagaria o feedback novo antes da hora.
    clearPending();
    reducedMotion.value = prefersReducedMotion();
    lastResult.value = isCorrect ? 'success' : 'error';

    const text = isCorrect
      ? 'Acertou'
      : correctName
        ? `Errou, era ${correctName}`
        : 'Errou';
    // Alterna um espaço no fim para o leitor de tela anunciar de novo
    // mesmo quando o texto se repete ("Acertou", "Acertou").
    toggle = !toggle;
    announcement.value = toggle ? text : `${text} `;

    if (!isCorrect) vibrate(ERROR_VIBRATION);

    timeoutId = setTimeout(() => {
      lastResult.value = null;
      timeoutId = null;
    }, FEEDBACK_DURATION);
  };

  const resetFeedback = (): void => {
    clearPending();
    lastResult.value = null;
    announcement.value = '';
  };

  if (getCurrentScope()) {
    onScopeDispose(clearPending);
  }

  return {
    lastResult,
    announcement,
    classFeedback,
    staffFeedbackClass,
    processFeedback,
    resetFeedback,
  };
};
