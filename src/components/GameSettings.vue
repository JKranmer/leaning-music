<template>
  <div
    role="group"
    aria-label="Configurações do jogo"
    class="flex justify-center items-center gap-3 flex-wrap"
  >
    <ClaveSelector
      class="w-full"
      :options="claveOptions"
      :model-value="typeClave.value"
      :disabled="isStart"
      @update:model-value="handleSetClave"
    />
    <button
      type="button"
      :class="controlClass"
      :disabled="isStart"
      :aria-pressed="isCifra"
      @click="handleToggleCifra"
    >
      Cifra: <badge>{{ isCifra ? 'sim' : 'não' }}</badge>
    </button>
    <button
      v-if="currentDifficulty"
      type="button"
      :class="controlClass"
      :disabled="isStart"
      @click="handleToggleDifficulty"
    >
      Dificuldade: <badge>{{ currentDifficulty.text }}</badge>
    </button>
    <button
      v-if="currentChordState"
      type="button"
      :class="controlClass"
      :disabled="isStart"
      @click="handleToggleChordState"
    >
      Estado: <badge>{{ currentChordState.text }}</badge>
    </button>
    <button
      v-if="!currentChordState"
      type="button"
      :class="controlClass"
      :disabled="isStart"
      @click="handleToggleIntervalMode"
    >
      Modo: <badge>{{ isIntervalMode ? 'Intervalo' : 'Leitura' }}</badge>
    </button>
    <button
      v-if="isIntervalMode && intervalFilter !== undefined"
      type="button"
      :class="controlClass"
      :disabled="isStart"
      @click="handleToggleIntervalFilter"
    >
      Intervalo: <badge>{{ intervalFilter }}</badge>
    </button>
    <button
      v-if="!currentChordState"
      type="button"
      :class="iconClass"
      :disabled="isStart"
      aria-label="Som"
      :aria-pressed="hasVolume"
      :title="hasVolume ? 'Som ligado' : 'Som desligado'"
      @click="handleToggleVolume"
    >
      <svg-icon
        type="mdi"
        aria-hidden="true"
        :path="hasVolume ? mdilVolumeHigh : mdilVolumeOff"
      ></svg-icon>
    </button>
    <button
      type="button"
      :class="iconClass"
      :disabled="isStart"
      aria-label="Mostrar resposta"
      :aria-pressed="hasAnswer"
      :title="hasAnswer ? 'Resposta visível' : 'Resposta oculta'"
      @click="handleToggleAnswer"
    >
      <svg-icon
        type="mdi"
        aria-hidden="true"
        :path="hasAnswer ? mdilEye : mdilEyeOff"
      ></svg-icon>
    </button>
  </div>
</template>

<script setup lang="ts">
import Badge from '@/components/Badge.vue';
import ClaveSelector from '@/components/ClaveSelector.vue';
import type { ClaveOption } from '@/common/claves.js';
import SvgIcon from '@jamescoyle/vue-icon';
import {
  mdilVolumeHigh,
  mdilVolumeOff,
  mdilEye,
  mdilEyeOff,
} from '@mdi/light-js';

interface Props {
  typeClave: { text: string; value: string; url: string };
  claveOptions: readonly ClaveOption[];
  isCifra: boolean;
  hasVolume: boolean;
  hasAnswer: boolean;
  isStart?: boolean;
  currentDifficulty?: { value: string; text: string; description: string };
  currentChordState?: { value: string; text: string; description: string };
  isIntervalMode?: boolean;
  intervalFilter?: string;
}

interface Emits {
  (e: 'set-clave', value: string): void;
  (e: 'toggle-cifra'): void;
  (e: 'toggle-volume'): void;
  (e: 'toggle-answer'): void;
  (e: 'toggle-difficulty'): void;
  (e: 'toggle-chord-state'): void;
  (e: 'toggle-interval-mode'): void;
  (e: 'toggle-interval-filter'): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

// Visual de chip/controle: borda, hover e estado desabilitado tracejado
// (não depende só de opacidade).
const baseControl =
  'group inline-flex items-center gap-2 rounded-full border border-primary-500 bg-primary-900 text-stone-100 transition-colors enabled:hover:border-teal-300 enabled:hover:bg-primary-500/30 disabled:cursor-not-allowed disabled:border-dashed disabled:border-stone-500 disabled:bg-transparent disabled:text-stone-400';
const controlClass = `${baseControl} py-1 pl-3 pr-1`;
const iconClass = `${baseControl} p-2`;

const handleSetClave = (value: string) => emit('set-clave', value);
const handleToggleCifra = () => emit('toggle-cifra');
const handleToggleVolume = () => emit('toggle-volume');
const handleToggleAnswer = () => emit('toggle-answer');
const handleToggleDifficulty = () => emit('toggle-difficulty');
const handleToggleChordState = () => emit('toggle-chord-state');
const handleToggleIntervalMode = () => emit('toggle-interval-mode');
const handleToggleIntervalFilter = () => emit('toggle-interval-filter');
</script>
