import { ref, computed, getCurrentScope, onScopeDispose } from 'vue';
import { notas } from '../common/AllPositionNotas.js';

export const REVEAL_DURATION = 700; // ms

/**
 * Depois de um erro, guarda por alguns instantes qual era a nota certa,
 * para a tela destacar o botão correto e mostrar "Era <nota>".
 */
export const useAnswerReveal = (duration = REVEAL_DURATION) => {
  const revealedIndex = ref<number | null>(null);
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const revealedName = computed(() =>
    revealedIndex.value === null ? '' : (notas[revealedIndex.value]?.name ?? ''),
  );

  const clear = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    revealedIndex.value = null;
  };

  const reveal = (noteIndex: number): void => {
    clear();
    if (noteIndex < 0 || noteIndex >= notas.length) return;
    revealedIndex.value = noteIndex;
    timeoutId = setTimeout(() => {
      revealedIndex.value = null;
      timeoutId = null;
    }, duration);
  };

  if (getCurrentScope()) {
    onScopeDispose(clear);
  }

  return { revealedIndex, revealedName, reveal, clear };
};
