<template>
  <div>
    <slot
      :game-state="gameState"
      :timer="timer"
      :audio="audio"
      :score="score"
      :feedback="feedback"
      :game-settings="gameSettings"
      :note-name="noteName"
      :toggle-start="toggleStart"
      :on-note-selected="handleNoteSelection"
      :repeat-synth="repeatSynth"
      :round-result="roundResult"
      :is-holding="isHolding"
      :start-review="startReview"
      :can-review="canReview"
      :is-review-round="isReviewRound"
      :round-total="roundTotal"
    />
    <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {{ feedback.announcement.value }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  isBoolean,
  useStoredPreference,
} from '@/hooks/useStoredPreference.js';
import { useTimer } from '@/hooks/useTimer.js';
import { useAudio } from '@/hooks/useAudio.js';
import { useScore } from '@/hooks/useScore.js';
import { useFeedback } from '@/hooks/useFeedback.js';
import { useGameSettings } from '@/hooks/useGameSettings.js';
import { useGameState } from '@/hooks/useGameState.js';
import { useNoteName } from '@/hooks/useNoteName.js';
import { useKeyboardInput } from '@/hooks/useKeyboardInput.js';
import { useBestScore, type BestRecord } from '@/hooks/useBestScore.js';
import { allPositionNotas } from '@/common/AllPositionNotas.js';
import {
  buildReviewPositions,
  type RoundMistake,
} from '@/common/staffPositions.js';

interface GameState {
  isGameActive: boolean;
  currentPosition: number;
  availablePositions: number[];
}

// Emits para comunicar com componente pai sobre a validação
const emit = defineEmits<{
  validateNote: [noteIndex: number, gameState: GameState, claveType: string];
  /** A rodada passou para o próximo exercício (não emitido no fim). */
  advance: [];
}>();

// Props para receber resultado da validação
const props = defineProps<{
  /** Clave da tela ('sol', 'fa', 'do', 'do-line-3'); cada view informa a sua. */
  clave: string;
  validationResult?: { isValid: boolean; error?: string; correctName?: string };
  useCustomEndGameLogic?: boolean;
  totalExercises?: number;
  /** Identifica modo + clave para guardar o recorde pessoal. */
  recordKey?: string;
  /** Descrição legível do modo + clave, mostrada no resultado. */
  recordLabel?: string;
  /**
   * Depois de um erro, segura o exercício atual por este tempo (ms) antes
   * de avançar, para a tela mostrar a resposta certa sobre a nota errada.
   * Respostas nesse intervalo são ignoradas e o cronômetro fica parado.
   * 0 = avança na hora.
   */
  errorHoldMs?: number;
  /**
   * Chave para lembrar o som (ligado/desligado) entre visitas. Sem ela, o
   * som começa desligado a cada montagem. Lida só na criação: a tela não
   * troca de chave enquanto está montada.
   */
  soundPreferenceKey?: string;
  /**
   * Permite, no fim da rodada, treinar só as posições erradas ("Treinar
   * estas notas"). Vale só para notas isoladas (sem lógica customizada).
   */
  reviewEnabled?: boolean;
}>();

interface RoundResult {
  timeMs: number;
  success: number;
  error: number;
  /** Notas que o usuário errou (resposta certa e posição), na ordem. */
  mistakes: RoundMistake[];
  isNewRecord: boolean;
  previous: BestRecord | null;
  best: BestRecord | null;
  context: string;
  /** Motivo de o recorde não ter sido registrado (ex.: resposta visível). */
  recordNotice: string;
  /** Posições para a rodada de revisão (vazio se a revisão não vale). */
  reviewPositions: number[];
  /** Clave em que a rodada foi jogada. */
  clave: string;
}

const REVIEW_NOTICE = 'Rodada de revisão: não conta para o recorde.';

const timer = useTimer();
const audio = useAudio(
  props.soundPreferenceKey
    ? useStoredPreference(props.soundPreferenceKey, false, isBoolean)
    : ref(false),
);
const score = useScore();
const feedback = useFeedback();
const gameSettings = useGameSettings();
const gameState = useGameState();
const noteName = useNoteName();
const bestScore = useBestScore();

const mistakes = ref<RoundMistake[]>([]);
/** A rodada atual é de revisão (só as posições erradas, sem recorde). */
const isReviewRound = ref(false);
/** Quantidade de notas da rodada atual (19, ou as da revisão). */
const roundTotal = ref(allPositionNotas.length);
const isHolding = ref(false);
let holdTimeout: ReturnType<typeof setTimeout> | null = null;

const clearHold = (): void => {
  if (holdTimeout !== null) {
    clearTimeout(holdTimeout);
    holdTimeout = null;
  }
  isHolding.value = false;
};
onBeforeUnmount(clearHold);
const roundResult = ref<RoundResult | null>(null);
// "Mostrar resposta" ligado no início da rodada invalida o recorde (as
// configurações ficam travadas durante a rodada).
let answerVisibleInRound = false;

// Fecha a rodada: para o cronômetro, calcula o resultado e o recorde.
const finishRound = (): void => {
  timer.stopTimer();
  gameState.isStart.value = false;
  gameState.messageEnd.value = true;

  const { success, error } = score.score.value;
  const timeMs = timer.time.value * 1000;
  const canRecord =
    Boolean(props.recordKey) && !answerVisibleInRound && !isReviewRound.value;
  const record =
    canRecord && props.recordKey
      ? bestScore.submit(props.recordKey, {
          success,
          total: success + error,
          timeMs,
        })
      : null;
  const currentBest =
    !canRecord && props.recordKey ? bestScore.getBest(props.recordKey) : null;

  roundResult.value = {
    timeMs,
    success,
    error,
    mistakes: [...mistakes.value],
    isNewRecord: record?.isNewRecord ?? false,
    previous: record?.previous ?? null,
    best: record?.best ?? currentBest,
    context: isReviewRound.value
      ? [props.recordLabel, 'Revisão'].filter(Boolean).join(' · ')
      : (props.recordLabel ?? ''),
    recordNotice: isReviewRound.value
      ? REVIEW_NOTICE
      : props.recordKey && answerVisibleInRound
        ? 'Recorde não registrado: resposta visível.'
        : '',
    reviewPositions:
      props.reviewEnabled && !props.useCustomEndGameLogic
        ? buildReviewPositions(
            mistakes.value.flatMap(m =>
              m.position === undefined ? [] : [m.position],
            ),
          )
        : [],
    clave: props.clave,
  };
};

// Nota a tocar: a sorteada pelo próprio GameContainer, na clave da view.
// Na lógica customizada (acordes) a view controla os exercícios e o sorteio
// interno não é o que está na pauta, então não há nota a tocar.
const currentNoteName = computed(() => {
  if (props.useCustomEndGameLogic) return '';
  return noteName.getNoteName(
    gameState.gameState.value.currentPosition,
    props.clave,
  );
});

/**
 * Começa uma rodada. Sem posições, é a rodada normal (19 notas, conta para
 * o recorde); com posições, é a rodada de revisão.
 */
const startGame = (reviewPositions: readonly number[] = []): void => {
  clearHold();
  isReviewRound.value = reviewPositions.length > 0;
  roundTotal.value = isReviewRound.value
    ? reviewPositions.length
    : allPositionNotas.length;
  gameState.initGame(isReviewRound.value ? reviewPositions : undefined);
  timer.resetTimer();
  score.resetScore();
  feedback.resetFeedback();
  if (isReviewRound.value) {
    const n = reviewPositions.length;
    feedback.announcement.value = `Revisão com ${n} ${n === 1 ? 'nota' : 'notas'}. Não conta para o recorde.`;
  }
  mistakes.value = [];
  roundResult.value = null;
  answerVisibleInRound = gameSettings.hasAnswer.value;
  gameState.isStart.value = true;
  timer.initTimer();

  if (audio.hasVolume.value && currentNoteName.value) {
    audio.playNote(currentNoteName.value);
  }
};

// O botão "Treinar estas notas" só vale para a rodada que acabou de
// terminar, na mesma clave (as posições teriam outros nomes em outra clave)
// e com a revisão ainda permitida pela tela (ex.: modo leitura).
const canReview = computed(
  () =>
    Boolean(props.reviewEnabled) &&
    !gameState.isStart.value &&
    roundResult.value !== null &&
    roundResult.value.reviewPositions.length > 0 &&
    roundResult.value.clave === props.clave,
);

const startReview = (): void => {
  if (!canReview.value || !roundResult.value) return;
  startGame(roundResult.value.reviewPositions);
};

const stopGame = (): void => {
  clearHold();
  timer.stopTimer();
  gameState.isStart.value = false;
};

const toggleStart = (): void => {
  if (gameState.isStart.value) {
    stopGame();
  } else {
    startGame();
  }
};

const repeatSynth = (): void => {
  if (audio.hasVolume.value && currentNoteName.value) {
    audio.playNote(currentNoteName.value);
  }
};

// Função chamada quando uma nota é selecionada
const handleNoteSelection = (noteIndex: number): void => {
  // fora da rodada ou mostrando a resposta de um erro: ignora
  if (!gameState.gameState.value.isGameActive || isHolding.value) return;

  // Emit para o componente pai fazer a validação
  emit(
    'validateNote',
    noteIndex,
    gameState.gameState.value,
    props.clave,
  );
};

// Watcher para reagir ao resultado da validação
watch(
  () => props.validationResult,
  result => {
    if (!result) return;

    if (result.error) {
      console.error('Erro na validação:', result.error);
      return;
    }

    // Processar feedback e atualizar score
    feedback.processFeedback(result.isValid, result.correctName);
    score.updateScore(result.isValid);
    if (!result.isValid && result.correctName) {
      // A posição só acompanha o nome quando a resposta é a própria nota
      // da pauta (revisão permitida, ex.: modo leitura). No intervalo a
      // resposta é outra nota, e nos acordes a posição sorteada aqui não é
      // a da pauta: nesses casos guarda só o nome (D15).
      const position =
        props.reviewEnabled && !props.useCustomEndGameLogic
          ? gameState.gameState.value.currentPosition
          : undefined;
      mistakes.value.push({ name: result.correctName, position });
    }

    const holdMs = props.errorHoldMs ?? 0;
    if (!result.isValid && holdMs > 0) {
      // o jogador fica travado na revelação: esse tempo não conta
      timer.pauseTimer();
      isHolding.value = true;
      holdTimeout = setTimeout(() => {
        holdTimeout = null;
        isHolding.value = false;
        // no último exercício, advance fecha a rodada (stopTimer) e o
        // resume abaixo não tem efeito: o tempo final fica sem a pausa
        advance();
        timer.resumeTimer();
      }, holdMs);
      return;
    }
    advance();
  },
);

const advance = (): void => {
  const finished = proceedToNextNote();
  if (!finished) emit('advance');
};

/** Vai para o próximo exercício; devolve true se a rodada acabou. */
const proceedToNextNote = (): boolean => {
  // Se está usando lógica customizada (para acordes)
  if (props.useCustomEndGameLogic && props.totalExercises) {
    const totalAttempts = score.score.value.success + score.score.value.error;

    if (totalAttempts >= props.totalExercises) {
      finishRound();
      return true;
    }

    // Para lógica customizada, não chamamos gameState.proceedToNextNote()
    // pois a navegação é controlada pela view (evento advance)
    return false;
  }

  // Lógica original para notas individuais
  const remainingNotes = gameState.gameState.value.availablePositions.length;

  if (remainingNotes === 1) {
    finishRound();
    return true;
  }

  gameState.proceedToNextNote();

  // Tocar nova nota
  if (audio.hasVolume.value && currentNoteName.value) {
    audio.playNote(currentNoteName.value);
  }
  return false;
};

// Configurar keyboard input
useKeyboardInput(() => gameState.gameState.value, handleNoteSelection);
</script>
