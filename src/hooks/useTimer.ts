import { ref, computed, getCurrentScope, onScopeDispose } from 'vue';

// Intervalo só para atualizar a tela. O tempo exibido vem sempre de
// performance.now(), então atrasos do setInterval (aba em segundo plano,
// CPU ocupada) não acumulam erro.
const TICK_INTERVAL = 30; // ms

const pad = (value: number): string =>
  value < 10 ? `0${value}` : value.toString();

export const formatTime = (totalSeconds: number): string => {
  const centiseconds = Math.floor(totalSeconds * 100);
  const minutes = Math.floor(centiseconds / 6000) % 60;
  const seconds = Math.floor(centiseconds / 100) % 60;
  const hundredths = centiseconds % 100;
  return `${pad(minutes)}:${pad(seconds)}:${pad(hundredths)}`;
};

export const useTimer = () => {
  const elapsedMs = ref(0);
  let accumulatedMs = 0;
  let startedAt: number | null = null;
  let intervalId: ReturnType<typeof setInterval> | null = null;

  /** Tempo decorrido em segundos. */
  const time = computed(() => elapsedMs.value / 1000);
  const timeFormatted = computed(() => formatTime(time.value));
  const isRunning = (): boolean => startedAt !== null;

  const tick = (): void => {
    if (startedAt === null) return;
    elapsedMs.value = accumulatedMs + (performance.now() - startedAt);
  };

  const clearTick = (): void => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const initTimer = (): void => {
    if (isRunning()) return;
    startedAt = performance.now();
    intervalId = setInterval(tick, TICK_INTERVAL);
  };

  const stopTimer = (): void => {
    if (startedAt !== null) {
      tick();
      accumulatedMs = elapsedMs.value;
      startedAt = null;
    }
    clearTick();
  };

  const resetTimer = (): void => {
    accumulatedMs = 0;
    elapsedMs.value = 0;
    if (startedAt !== null) startedAt = performance.now();
  };

  if (getCurrentScope()) {
    onScopeDispose(clearTick);
  }

  return {
    time,
    timeFormatted,
    stopTimer,
    resetTimer,
    initTimer,
  };
};
