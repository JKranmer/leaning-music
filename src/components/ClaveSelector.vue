<template>
  <fieldset class="flex flex-col items-center gap-1">
    <legend class="sr-only">Clave</legend>
    <div
      class="inline-flex flex-wrap justify-center rounded-full border border-primary-500 bg-primary-900 p-1 text-sm"
      :class="{ 'border-dashed border-stone-500 bg-transparent': disabled }"
    >
      <label
        v-for="option in options"
        :key="option.value"
        class="relative"
        :title="`Clave de ${option.text}`"
      >
        <input
          type="radio"
          class="peer sr-only"
          :name="name"
          :value="option.value"
          :checked="option.value === modelValue"
          :disabled="disabled"
          :aria-label="`Clave de ${option.text}`"
          @change="emit('update:modelValue', option.value)"
        />
        <span
          aria-hidden="true"
          class="block cursor-pointer select-none rounded-full px-3 pt-1 pb-0.5 text-stone-200 transition-colors hover:bg-primary-500/30 peer-checked:bg-primary-500 peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-300 peer-disabled:cursor-not-allowed peer-disabled:text-stone-400 peer-disabled:hover:bg-transparent peer-checked:peer-disabled:bg-stone-700 peer-checked:peer-disabled:text-stone-200"
        >
          <span v-if="option.value === modelValue" class="mr-1">✓</span
          >{{ option.shortText }}
        </span>
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import type { ClaveOption } from '@/common/claves.js';

withDefaults(
  defineProps<{
    options: readonly ClaveOption[];
    modelValue: string;
    disabled?: boolean;
    name?: string;
  }>(),
  { disabled: false, name: 'clave' },
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>
