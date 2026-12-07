import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { effectScope } from 'vue';
import { useTimer, formatTime } from '../useTimer.js';

let now = 0;

describe('useTimer', () => {
  beforeEach(() => {
    now = 1000;
    vi.useFakeTimers();
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const advance = (ms: number) => {
    now += ms;
    vi.advanceTimersByTime(ms);
  };

  it('começa zerado', () => {
    const { time, timeFormatted } = useTimer();
    expect(time.value).toBe(0);
    expect(timeFormatted.value).toBe('00:00:00');
  });

  it('após 60 s reais mostra 60 s (erro < 0,1 s)', () => {
    const { time, timeFormatted, initTimer } = useTimer();
    initTimer();
    advance(60_000);
    expect(Math.abs(time.value - 60)).toBeLessThan(0.1);
    expect(timeFormatted.value).toBe('01:00:00');
  });

  it('não atrasa quando os ticks são raros (aba em segundo plano)', () => {
    const { time, initTimer } = useTimer();
    initTimer();
    // o relógio anda 60 s, mas só um tick dispara
    now += 59_970;
    vi.advanceTimersByTime(30);
    expect(Math.abs(time.value - 60)).toBeLessThan(0.1);
  });

  it('stopTimer congela o valor no instante da parada', () => {
    const { time, initTimer, stopTimer } = useTimer();
    initTimer();
    advance(1_000);
    now += 15; // entre dois ticks
    stopTimer();
    expect(time.value).toBeCloseTo(1.015, 5);
    advance(5_000);
    expect(time.value).toBeCloseTo(1.015, 5);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('resetTimer zera o tempo', () => {
    const { time, initTimer, stopTimer, resetTimer } = useTimer();
    initTimer();
    advance(2_000);
    stopTimer();
    resetTimer();
    expect(time.value).toBe(0);
    initTimer();
    advance(500);
    expect(time.value).toBeCloseTo(0.5, 5);
  });

  it('initTimer repetido não cria dois intervalos', () => {
    const { initTimer } = useTimer();
    initTimer();
    initTimer();
    expect(vi.getTimerCount()).toBe(1);
  });

  it('limpa o intervalo quando o escopo é descartado', () => {
    const scope = effectScope();
    const timer = scope.run(() => useTimer())!;
    timer.initTimer();
    scope.stop();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('formatTime', () => {
  it.each([
    [0, '00:00:00'],
    [1.234, '00:01:23'],
    [59.999, '00:59:99'],
    [61.5, '01:01:50'],
    [600, '10:00:00'],
  ])('%s s → %s', (seconds, expected) => {
    expect(formatTime(seconds)).toBe(expected);
  });
});
