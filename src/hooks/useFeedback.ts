import { ref, getCurrentScope, onScopeDispose } from 'vue';

export const FEEDBACK_DURATION = 200; // ms

export const useFeedback = () => {
  const classFeedback = ref('');
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const clearPending = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  const processFeedback = (isCorrect: boolean): void => {
    // Uma resposta nova cancela o apagamento agendado pela anterior,
    // senão o timeout antigo apagaria o feedback novo antes da hora.
    clearPending();
    classFeedback.value = isCorrect ? 'bg-teal-950' : 'bg-rose-950';
    timeoutId = setTimeout(() => {
      classFeedback.value = '';
      timeoutId = null;
    }, FEEDBACK_DURATION);
  };

  if (getCurrentScope()) {
    onScopeDispose(clearPending);
  }

  return {
    classFeedback,
    processFeedback,
  };
};
