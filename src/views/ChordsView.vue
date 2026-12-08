<template>
  <GameContainer
    :clave="typeClave.value"
    :validation-result="validationResult"
    :record-key="recordKey"
    :record-label="recordLabel"
    :error-hold-ms="REVEAL_DURATION"
    :sound-preference-key="`${NOTA_PREF}som`"
    :review-enabled="!isIntervalMode"
    @validate-note="handleValidateNote"
    @advance="onAdvance"
  >
    <template
      #default="{
        gameState,
        timer,
        audio,
        score,
        feedback,
        gameSettings,
        noteName,
        toggleStart,
        onNoteSelected,
        repeatSynth,
        roundResult,
        isHolding,
        startReview,
        canReview,
        isReviewRound,
        roundTotal,
      }"
    >
      <div
        class="transition sm:flex sm:justify-center sm:items-center bg-primary-950 text-stone-100 h-full min-h-screen"
        :class="feedback.classFeedback.value"
      >
        <div class="box-border my-0 mx-auto max-w-[40.625rem] p-8 w-full">
          <header class="mb-4 flex items-center justify-between gap-4">
            <RouterLink
              :to="{ name: 'home' }"
              class="text-sm text-stone-300 no-underline hover:text-white hover:underline"
              ><span aria-hidden="true">← </span>Início</RouterLink
            >
            <h1 class="text-base font-bold text-stone-200">Encontre a nota</h1>
          </header>
          <div>
            <GameSettings
              :type-clave="typeClave"
              :clave-options="claveOptions"
              :is-cifra="isCifra"
              :has-volume="audio.hasVolume.value"
              :has-answer="gameSettings.hasAnswer.value"
              :is-start="gameState.isStart.value"
              :is-interval-mode="isIntervalMode"
              :interval-filter="intervalFilterLabel"
              @set-clave="setClave"
              @toggle-cifra="toggleCifra"
              @toggle-volume="audio.toggleVolume"
              @toggle-answer="gameSettings.toggleAnswer"
              @toggle-interval-mode="toggleIntervalMode"
              @toggle-interval-filter="toggleIntervalFilter"
            />

            <template v-if="!(gameState.messageEnd.value && roundResult)">
            <ScoreBoard
              :time-formatted="timer.timeFormatted.value"
              :score="score.score.value"
              :total-notes="roundTotal"
              :has-answer="gameSettings.hasAnswer.value"
              :is-start="gameState.isStart.value"
              :current-note-name="
                answerLabel(gameState.gameState.value.currentPosition)
              "
            />
            <p
              v-if="isReviewRound && gameState.isStart.value"
              ref="reviewBanner"
              tabindex="-1"
              data-review-banner
              class="mt-4 focus:outline-none rounded-md border border-teal-300 px-3 pt-1.5 pb-1 text-center text-sm text-teal-100"
            >
              Revisão: só as notas que você errou. Não conta para o recorde.
            </p>
            <p
              v-if="!gameState.isStart.value"
              data-onboarding
              class="mt-6 text-center text-stone-200"
            >
              {{ instruction }}
            </p>
            <div
              v-if="isIntervalMode && gameState.isStart.value"
              class="text-white text-center mt-3 text-base"
            >
              Qual nota está uma
              <strong class="text-teal-300">{{
                currentInterval.name
              }}</strong>
              acima da nota na pauta?
            </div>
            </template>
          </div>
          <template v-if="!(gameState.messageEnd.value && roundResult)">
          <div
            class="relative flex flex-wrap w-full box-border justify-center gap-8 border-2 border-primary-900 rounded-lg pt-12 pb-4 pl-4 pr-4 sm:px-12 sm:py-8 bg-primary-900 my-6 transition-shadow"
            :class="feedback.staffFeedbackClass.value"
          >
            <span
              v-if="feedback.lastResult.value"
              aria-hidden="true"
              class="absolute top-2 right-4 text-4xl font-bold leading-none"
              :class="
                feedback.lastResult.value === 'success'
                  ? 'text-teal-300'
                  : 'text-rose-300'
              "
              >{{ feedback.lastResult.value === 'success' ? '✓' : '✗' }}</span
            >
            <!-- canto superior esquerdo: não cobre notas graves nem agudas -->
            <p
              v-if="revealedName"
              class="absolute top-3 left-4 text-lg font-bold text-rose-200"
            >
              Era {{ revealedName }}
            </p>
            <StaffFrame>
              <Staff :class="gameState.classOutPauta.value">
                <MusicalNote
                  v-show="gameState.isStart.value"
                  :position="gameState.positionNotaStyle.value"
                />
                <ChordsType
                  class="absolute"
                  :class="typeClave.value"
                  :src="typeClave.url"
                  :type="typeClave.value"
                />
              </Staff>
            </StaffFrame>
            <!-- btn group -->
            <NotesButtonGroup
              :is-start="gameState.isStart.value"
              :is-cifra="isCifra"
              :revealed-index="revealedIndex"
              :is-holding="isHolding"
              @note-selected="onNoteSelected"
            />
          </div>
          <div class="flex gap-4">
            <btn
              @click="toggleStart"
              class="w-full sm:w-auto"
              :background="
                gameState.isStart.value ? 'bg-rose-900' : 'bg-primary-500'
              "
            >
              {{ gameState.isStart.value ? 'Cancelar' : 'Iniciar' }}
            </btn>
            <btn
              @click="repeatSynth"
              v-if="
                audio.hasVolume.value &&
                noteName.getNoteName(
                  gameState.gameState.value.currentPosition,
                  typeClave.value,
                ) &&
                gameState.isStart.value
              "
              class="pt-0 pb-0"
              aria-label="Tocar a nota de novo"
              title="Tocar a nota de novo"
            >
              <svg-icon
                type="mdi"
                aria-hidden="true"
                :path="mdilPlay"
              ></svg-icon>
            </btn>
          </div>
          </template>
          <ResultPanel
            v-if="gameState.messageEnd.value && roundResult"
            :time-ms="roundResult.timeMs"
            :success="roundResult.success"
            :error="roundResult.error"
            :mistakes="roundResult.mistakes"
            :is-new-record="roundResult.isNewRecord"
            :previous="roundResult.previous"
            :best="roundResult.best"
            :context="roundResult.context"
            :record-notice="roundResult.recordNotice"
            :can-review="canReview"
            @play-again="toggleStart"
            @review="onReview(startReview)"
          />
        </div>
      </div>
    </template>
  </GameContainer>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';
import { RouterLink } from 'vue-router';
import GameContainer from '@/components/GameContainer.vue';
import MusicalNote from '@/components/MusicalNote.vue';
import ChordsType from '@/components/ChordsType.vue';
import Staff from '@/components/Staff.vue';
import StaffFrame from '@/components/StaffFrame.vue';
import GameSettings from '@/components/GameSettings.vue';
import ScoreBoard from '@/components/ScoreBoard.vue';
import ResultPanel from '@/components/ResultPanel.vue';
import Btn from '@/components/Btn.vue';
import NotesButtonGroup from '@/components/NotesButtonGroup.vue';
import { ClaveLabel, notas } from '@/common/AllPositionNotas.js';
import SvgIcon from '@jamescoyle/vue-icon';
import { mdilPlay } from '@mdi/light-js';
import { useChords, NOTA_PREF } from '@/hooks/useChords.js';
import { useStoredPreference } from '@/hooks/useStoredPreference.js';
import { useAnswerReveal, REVEAL_DURATION } from '@/hooks/useAnswerReveal.js';

const {
  setClave,
  claveOptions,
  typeClave,
  toggleCifra,
  isCifra,
  currentInterval,
  regenerateInterval,
  intervalFilterLabel,
  toggleIntervalFilter,
} = useChords();

const {
  revealedIndex,
  revealedName,
  reveal,
  clear: clearReveal,
} = useAnswerReveal();

// Depois de um erro, o GameContainer segura a nota errada na pauta enquanto
// a resposta certa é revelada; ao avançar, a revelação some e (no modo
// intervalo) um novo intervalo é sorteado para a próxima nota.
const onAdvance = (): void => {
  clearReveal();
  if (isIntervalMode.value) regenerateInterval();
};

// "Treinar estas notas": o painel some com o botão, então o foco vai para a
// faixa que avisa que é revisão (como o painel leva o foco ao título); dali
// o Tab segue para os botões de nota (D16).
const reviewBanner = ref<HTMLElement | null>(null);
const onReview = async (startReview: () => void): Promise<void> => {
  startReview();
  await nextTick();
  reviewBanner.value?.focus();
};

// Instrução curta mostrada antes de iniciar (onboarding).
const instruction = computed(() =>
  isIntervalMode.value
    ? 'Toque na nota que fica o intervalo pedido acima da nota da pauta. O cronômetro começa em Iniciar.'
    : 'Toque no nome da nota que aparecer na pauta (ou use as teclas C a B). São 19 notas; o cronômetro começa em Iniciar.',
);

// Recorde pessoal separado por modo (e intervalo escolhido) + clave.
const recordKey = computed(
  () =>
    `nota:${isIntervalMode.value ? `intervalo-${intervalFilterLabel.value}` : 'leitura'}:${typeClave.value.value}`,
);
const recordLabel = computed(
  () =>
    `Clave de ${typeClave.value.text} · ${isIntervalMode.value ? `Intervalo (${intervalFilterLabel.value})` : 'Leitura'}`,
);

// Estado da validação
const validationResult = ref<ValidationResult | undefined>(undefined);

// Tipos para melhor type safety
interface ValidationResult {
  isValid: boolean;
  error?: string;
  correctName?: string;
}

interface GameState {
  isGameActive: boolean;
  currentPosition: number;
  availablePositions: number[];
}

// Modo da tela (Leitura ou Intervalo), lembrado entre visitas (U1).
type GameMode = 'leitura' | 'intervalo';
const isGameMode = (value: unknown): value is GameMode =>
  value === 'leitura' || value === 'intervalo';
const gameMode = useStoredPreference<GameMode>(
  `${NOTA_PREF}modo`,
  'leitura',
  isGameMode,
);
const isIntervalMode = computed(() => gameMode.value === 'intervalo');
const toggleIntervalMode = () => {
  gameMode.value = isIntervalMode.value ? 'leitura' : 'intervalo';
};

// Função principal de validação chamada pelo GameContainer
const handleValidateNote = (
  noteIndex: number,
  gameState: GameState,
  claveType: string,
): void => {
  const result = validateNoteSelection(noteIndex, gameState, claveType);

  if (!result.isValid && !result.error) {
    const correctIdx = findCorrectNoteIndex(
      gameState.currentPosition,
      claveType,
    );
    reveal(correctIdx);
    result.correctName = notas[correctIdx]?.name;
  }

  // Cada resposta gera um objeto novo, e o watch do GameContainer reage à
  // troca de referência: não é preciso limpar o resultado depois.
  validationResult.value = result;
};

// Índice (em `notas`) da resposta certa para a nota atual: a própria nota
// no modo leitura, ou a nota N graus acima no modo intervalo.
const findCorrectNoteIndex = (
  currentPosition: number,
  claveType: string,
): number => {
  const claveKey = ClaveLabel[
    claveType as keyof typeof ClaveLabel
  ] as keyof (typeof notas)[0];
  const currentIdx = notas.findIndex(n =>
    (n[claveKey] as number[] | undefined)?.includes(currentPosition),
  );
  if (currentIdx < 0) return -1;
  return !isIntervalMode.value
    ? currentIdx
    : (currentIdx + currentInterval.value.steps) % notas.length;
};

// Resposta exibida com "mostrar resposta": nome da nota (ou a cifra, se a
// cifra estiver ligada), já considerando o modo intervalo.
const answerLabel = (currentPosition: number | undefined): string => {
  if (currentPosition === undefined) return '';
  const note = notas[findCorrectNoteIndex(currentPosition, typeClave.value.value)];
  if (!note) return '';
  return isCifra.value ? note.cifra : note.name;
};

// Validação principal com melhor estrutura
const validateNoteSelection = (
  noteIndex: number,
  gameState: GameState,
  claveType: string,
): ValidationResult => {
  if (!isValidNoteIndex(noteIndex)) {
    return {
      isValid: false,
      error: `Índice de nota inválido: ${noteIndex}`,
    };
  }

  if (!gameState.currentPosition && gameState.currentPosition !== 0) {
    return {
      isValid: false,
      error: 'Posição atual da nota não definida',
    };
  }

  try {
    const isValid =
      !isIntervalMode.value
        ? validateClaveNote(noteIndex, gameState.currentPosition, claveType)
        : validateIntervalNote(noteIndex, gameState.currentPosition, claveType);

    return { isValid };
  } catch (error) {
    return {
      isValid: false,
      error: `Erro durante validação: ${error}`,
    };
  }
};

// Validação de nota por clave - refatorada para ser mais limpa
const validateClaveNote = (
  noteIndex: number,
  currentPosition: number,
  claveType: string,
): boolean => {
  const selectedNote = notas[noteIndex];

  const positionProperty = ClaveLabel[
    claveType as keyof typeof ClaveLabel
  ] as keyof typeof selectedNote;

  if (!positionProperty || !selectedNote[positionProperty]) {
    throw new Error(`Propriedade de posição inválida para clave ${claveType}`);
  }

  const validPositions = selectedNote[positionProperty] as number[];
  return validPositions.includes(currentPosition);
};

// Validação de intervalo: abordagem diatônica — a Nª acima de uma nota
// é calculada pelo nome da nota (7 notas no ciclo), não por posição física no array.
// Ex: 7ª acima de Dó = Si (índice 0+6=6), independente de oitava.
const validateIntervalNote = (
  noteIndex: number,
  currentPosition: number,
  claveType: string,
): boolean => {
  const claveProperty = ClaveLabel[
    claveType as keyof typeof ClaveLabel
  ] as keyof (typeof notas)[0];
  const currentNote = notas.find(n =>
    (n[claveProperty] as number[] | undefined)?.includes(currentPosition),
  );
  if (!currentNote) return false;

  const currentNoteIndex = notas.indexOf(currentNote);
  const targetNoteIndex =
    (currentNoteIndex + currentInterval.value.steps) % notas.length;
  return notas[noteIndex].name === notas[targetNoteIndex].name;
};

// Funções auxiliares
const isValidNoteIndex = (index: number): boolean => {
  return index >= 0 && index < notas.length;
};
</script>
