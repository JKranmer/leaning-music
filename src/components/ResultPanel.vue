<template>
  <section
    class="w-full rounded-lg border-2 border-primary-500 bg-primary-900 p-6 sm:p-8 my-8 text-center"
    aria-labelledby="result-title"
  >
    <h2
      id="result-title"
      ref="titleRef"
      tabindex="-1"
      class="text-2xl font-bold sm:text-3xl focus:outline-none"
    >
      Fim da rodada
    </h2>
    <p v-if="context" class="mt-1 text-sm text-stone-300">{{ context }}</p>

    <p
      v-if="showNewRecord"
      data-new-record
      class="mx-auto mt-4 inline-block rounded-full bg-amber-300 px-4 pt-1 pb-0.5 font-bold text-stone-900"
    >
      <span aria-hidden="true">★ </span>Novo recorde!
    </p>

    <dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div class="rounded-md bg-primary-950 p-3">
        <dt class="text-xs uppercase text-stone-300">Tempo</dt>
        <dd class="text-xl font-bold tabular-nums" data-stat="tempo">
          {{ formatTime(timeMs / 1000) }}
        </dd>
      </div>
      <div class="rounded-md bg-primary-950 p-3">
        <dt class="text-xs uppercase text-stone-300">Acertos</dt>
        <dd class="text-xl font-bold" data-stat="acertos">
          {{ success }} / {{ total }}
        </dd>
      </div>
      <div class="rounded-md bg-primary-950 p-3">
        <dt class="text-xs uppercase text-stone-300">Erros</dt>
        <dd class="text-xl font-bold" data-stat="erros">{{ error }}</dd>
      </div>
      <div class="rounded-md bg-primary-950 p-3">
        <dt class="text-xs uppercase text-stone-300">Aproveitamento</dt>
        <dd class="text-xl font-bold" data-stat="aproveitamento">
          {{ accuracy }}%
        </dd>
      </div>
    </dl>

    <p
      v-if="recordNotice"
      data-record-notice
      class="mt-4 text-sm font-bold text-amber-200"
    >
      {{ recordNotice }}
    </p>
    <p class="mt-4 text-sm text-stone-200" data-best>
      <template v-if="showNewRecord && previous">
        Recorde anterior: {{ describe(previous) }}
      </template>
      <template v-else-if="showNewRecord">
        Primeiro recorde nesta combinação.
      </template>
      <template v-else-if="best">
        Seu recorde: {{ describe(best) }}
      </template>
    </p>

    <div class="mt-6 text-left">
      <h3 class="font-bold">Para revisar</h3>
      <p v-if="mistakeSummary.length === 0" class="mt-1 text-stone-200">
        Nenhum erro nesta rodada.
      </p>
      <ul v-else class="mt-2 flex flex-wrap gap-2" data-mistakes>
        <li
          v-for="item in mistakeSummary"
          :key="item.name"
          class="rounded-full border border-rose-300 px-3 pt-1 pb-0.5 text-rose-100"
        >
          {{ item.name }}
          <span class="text-rose-200">
            ({{ item.count }}
            {{ item.count === 1 ? 'erro' : 'erros' }})</span
          >
        </li>
      </ul>
    </div>

    <Btn
      class="mt-8 w-full sm:w-auto"
      background="bg-primary-500"
      data-play-again
      @click="emit('play-again')"
    >
      Jogar novamente
    </Btn>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import Btn from '@/components/Btn.vue';
import { formatTime } from '@/hooks/useTimer.js';
import { accuracyOf, type BestRecord } from '@/hooks/useBestScore.js';

const props = withDefaults(
  defineProps<{
    timeMs: number;
    success: number;
    error: number;
    /** Nomes das respostas certas que o usuário errou, na ordem. */
    mistakes?: string[];
    isNewRecord?: boolean;
    previous?: BestRecord | null;
    best?: BestRecord | null;
    /** Ex.: "Clave de Sol · Leitura". */
    context?: string;
    /** Explica por que a rodada não conta para o recorde. */
    recordNotice?: string;
  }>(),
  {
    mistakes: () => [],
    isNewRecord: false,
    previous: null,
    best: null,
    context: '',
    recordNotice: '',
  },
);

const emit = defineEmits<{ 'play-again': [] }>();

// o aviso de recorde não registrado tem prioridade sobre o selo
const showNewRecord = computed(() => props.isNewRecord && !props.recordNotice);

const total = computed(() => props.success + props.error);
const accuracy = computed(() =>
  accuracyOf({ success: props.success, total: total.value }),
);

const describe = (record: BestRecord) =>
  `${accuracyOf(record)}% em ${formatTime(record.timeMs / 1000)}`;

// Agrupa os erros por nota, do mais errado para o menos errado.
const mistakeSummary = computed(() => {
  const counts = new Map<string, number>();
  props.mistakes.forEach(name => counts.set(name, (counts.get(name) ?? 0) + 1));
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
});

const titleRef = ref<HTMLElement | null>(null);
onMounted(() => {
  // leva o foco (e o leitor de tela) para o resultado
  titleRef.value?.focus();
});
</script>
