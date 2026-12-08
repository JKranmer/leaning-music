<template>
  <div
    class="flex justify-center flex-wrap items-center mt-5 gap-2 md:max-w-60"
    :aria-busy="isHolding ? 'true' : undefined"
    :data-holding="isHolding ? 'true' : undefined"
  >
    <btn
      v-for="(nota, index) in notas"
      :key="index"
      :disabled="!isStart"
      @click="handleNoteClick(index)"
      class="relative w-auto"
      :aria-keyshortcuts="nota.cifra"
      :aria-disabled="isHolding ? 'true' : undefined"
      :class="{
        'ring-4 ring-teal-300 ring-offset-2 ring-offset-primary-900':
          revealedIndex === index,
        'border-dashed !border-stone-500 opacity-50':
          isHolding && revealedIndex !== index,
        'cursor-wait': isHolding,
      }"
      :background="revealedIndex === index ? 'bg-teal-700' : undefined"
      :data-revealed="revealedIndex === index ? 'true' : undefined"
    >
      {{ isCifra ? nota.cifra : nota.name }}
      <span
        v-if="!isCifra"
        aria-hidden="true"
        data-shortcut
        class="absolute top-0.5 right-1 text-xs leading-none font-normal opacity-80"
        >{{ nota.cifra }}</span
      >
    </btn>
  </div>
</template>

<script setup lang="ts">
import { defineEmits } from 'vue';
import Btn from '@/components/Btn.vue';
import { notas } from '@/common/AllPositionNotas';

interface Props {
  isStart: boolean;
  isCifra: boolean;
  /** Índice da nota certa a destacar depois de um erro. */
  revealedIndex?: number | null;
  /**
   * Pausa de revelação depois de um erro: as respostas são ignoradas.
   * Os botões ficam focáveis, mas com aria-disabled e aparência apagada.
   */
  isHolding?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  noteSelected: [index: number];
}>();

const handleNoteClick = (index: number) => {
  if (props.isHolding) return;
  emit('noteSelected', index);
};
</script>
