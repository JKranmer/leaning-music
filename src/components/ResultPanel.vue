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
          :key="item.key"
          class="rounded-full border border-rose-300 px-3 pt-1 pb-0.5 text-rose-100"
        >
          {{ item.name
          }}<span v-if="item.where" class="text-rose-200">
            · {{ item.where }}</span
          >
          <span v-if="!item.where || item.count > 1" class="text-rose-200">
            ({{ item.count }}
            {{ item.count === 1 ? 'erro' : 'erros' }})</span
          >
        </li>
      </ul>
      <template v-if="canReview && mistakeSummary.length > 0">
        <p id="review-hint" class="mt-4 text-sm text-stone-200">
          Uma rodada curta só com estas posições. É uma revisão: não conta
          para o recorde.
        </p>
        <Btn
          class="mt-2 w-full sm:w-auto"
          background="bg-teal-800"
          aria-describedby="review-hint"
          data-review
          @click="emit('review')"
        >
          Treinar estas notas
        </Btn>
      </template>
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
import {
  describeStaffPosition,
  type RoundMistake,
} from '@/common/staffPositions.js';

const props = withDefaults(
  defineProps<{
    timeMs: number;
    success: number;
    error: number;
    /** Respostas certas das notas erradas (com a posição, se houver). */
    mistakes?: RoundMistake[];
    isNewRecord?: boolean;
    previous?: BestRecord | null;
    best?: BestRecord | null;
    /** Ex.: "Clave de Sol · Leitura". */
    context?: string;
    /** Explica por que a rodada não conta para o recorde. */
    recordNotice?: string;
    /** Mostra "Treinar estas notas" (rodada só com as posições erradas). */
    canReview?: boolean;
  }>(),
  {
    mistakes: () => [],
    isNewRecord: false,
    previous: null,
    best: null,
    context: '',
    recordNotice: '',
    canReview: false,
  },
);

const emit = defineEmits<{ 'play-again': []; review: [] }>();

// o aviso de recorde não registrado tem prioridade sobre o selo
const showNewRecord = computed(() => props.isNewRecord && !props.recordNotice);

const total = computed(() => props.success + props.error);
const accuracy = computed(() =>
  accuracyOf({ success: props.success, total: total.value }),
);

const describe = (record: BestRecord) =>
  `${accuracyOf(record)}% em ${formatTime(record.timeMs / 1000)}`;

// Agrupa os erros por nota e posição, do mais errado para o menos errado;
// no empate, da posição mais grave para a mais aguda (como na pauta).
// Sem posição (acordes), agrupa só pelo nome.
const mistakeSummary = computed(() => {
  const groups = new Map<
    string,
    { key: string; name: string; position?: number; count: number }
  >();
  props.mistakes.forEach(({ name, position }) => {
    const key = `${name}|${position ?? ''}`;
    const group = groups.get(key);
    if (group) group.count += 1;
    else groups.set(key, { key, name, position, count: 1 });
  });
  return [...groups.values()]
    .map(group => ({
      ...group,
      where:
        group.position === undefined
          ? ''
          : describeStaffPosition(group.position),
    }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        (b.position ?? 0) - (a.position ?? 0),
    );
});

const titleRef = ref<HTMLElement | null>(null);
onMounted(() => {
  // leva o foco (e o leitor de tela) para o resultado
  titleRef.value?.focus();
});
</script>
