/**
 * Recorde pessoal por modo + clave, salvo no localStorage.
 *
 * Regra do recorde: vence a rodada com MAIOR aproveitamento (acertos/total);
 * em caso de empate no aproveitamento, vence a de MENOR tempo. Assim, com
 * 100% de acerto o recorde passa a ser o melhor tempo, e uma rodada rápida
 * com mais erros nunca supera uma mais lenta com mais acertos.
 */

export const STORAGE_PREFIX = 'harmony:recorde:';

export interface RoundScore {
  success: number;
  total: number;
  /** Duração da rodada em milissegundos. */
  timeMs: number;
}

export interface BestRecord extends RoundScore {
  /** Data ISO de quando o recorde foi feito. */
  date: string;
}

export interface SubmitResult {
  isNewRecord: boolean;
  /** Recorde anterior (null se era a primeira rodada nessa combinação). */
  previous: BestRecord | null;
  /** Recorde em vigor depois desta rodada. */
  best: BestRecord;
}

/** Aproveitamento em % inteiro (0–100). */
export const accuracyOf = (score: Pick<RoundScore, 'success' | 'total'>) =>
  score.total > 0 ? Math.round((score.success / score.total) * 100) : 0;

/** `candidate` é melhor que `current` pela regra do recorde? */
export const isBetterScore = (
  candidate: RoundScore,
  current: RoundScore | null,
): boolean => {
  if (candidate.total <= 0) return false;
  if (!current || current.total <= 0) return true;
  // compara as frações sem arredondar: a/b > c/d  ⇔  a·d > c·b
  const left = candidate.success * current.total;
  const right = current.success * candidate.total;
  if (left !== right) return left > right;
  return candidate.timeMs < current.timeMs;
};

const isRecord = (value: unknown): value is BestRecord => {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.success === 'number' &&
    typeof v.total === 'number' &&
    typeof v.timeMs === 'number' &&
    typeof v.date === 'string' &&
    v.total > 0 &&
    v.success >= 0 &&
    v.success <= v.total &&
    v.timeMs >= 0
  );
};

const defaultStorage = (): Storage | null => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    // acesso ao localStorage pode lançar (modo privado, cookies bloqueados)
    return null;
  }
};

export const useBestScore = (
  storage: Storage | null = defaultStorage(),
  now: () => Date = () => new Date(),
) => {
  const getBest = (key: string): BestRecord | null => {
    if (!storage) return null;
    try {
      const raw = storage.getItem(STORAGE_PREFIX + key);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return isRecord(parsed) ? parsed : null;
    } catch {
      return null;
    }
  };

  const submit = (key: string, score: RoundScore): SubmitResult => {
    const previous = getBest(key);
    const candidate: BestRecord = {
      success: score.success,
      total: score.total,
      timeMs: Math.round(score.timeMs),
      date: now().toISOString(),
    };
    const isNewRecord = isBetterScore(candidate, previous);
    if (isNewRecord && storage) {
      try {
        storage.setItem(STORAGE_PREFIX + key, JSON.stringify(candidate));
      } catch {
        // cota cheia ou storage bloqueado: o recorde só não persiste
      }
    }
    return {
      isNewRecord,
      previous,
      best: isNewRecord || !previous ? candidate : previous,
    };
  };

  return { getBest, submit };
};
