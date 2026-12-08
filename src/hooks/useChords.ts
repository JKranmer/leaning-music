import { computed, ref } from 'vue';
import {
  CLAVE_OPTIONS,
  findClave,
  isClaveValue,
  type ClaveOption,
} from '../common/claves.js';
import {
  defaultStorage,
  isBoolean,
  PREFERENCE_PREFIX,
  useStoredPreference,
} from './useStoredPreference.js';

const INTERVALS = [
  { steps: 1, name: '2ª' },
  { steps: 2, name: '3ª' },
  { steps: 3, name: '4ª' },
  { steps: 4, name: '5ª' },
  { steps: 5, name: '6ª' },
  { steps: 6, name: '7ª' },
];

/** Prefixo das preferências da tela "Encontre a nota". */
export const NOTA_PREF = `${PREFERENCE_PREFIX}nota:`;

/** Filtro de intervalo: null = aleatório, ou o índice em INTERVALS. */
const isIntervalFilter = (value: unknown): value is number | null =>
  value === null ||
  (Number.isInteger(value) &&
    (value as number) >= 0 &&
    (value as number) < INTERVALS.length);

// Intervalo do exercício: o do filtro, ou um sorteado se o filtro é aleatório.
const pickInterval = (filter: number | null) => ({
  ...INTERVALS[filter ?? Math.floor(Math.random() * INTERVALS.length)],
});

// Estado por instância, como no useSequencyNotes. Clave, cifra e filtro de
// intervalo são lembrados entre visitas (U1); sem nada salvo, começa com Sol,
// sem cifra e intervalo aleatório. O intervalo sorteado não é salvo: ele
// muda a cada nota e deriva do filtro.
export const useChords = (storage: Storage | null = defaultStorage()) => {
  const claveValue = useStoredPreference<ClaveOption['value']>(
    `${NOTA_PREF}clave`,
    CLAVE_OPTIONS[0].value,
    isClaveValue,
    storage,
  );
  const typeClave = computed(
    () => findClave(claveValue.value) ?? CLAVE_OPTIONS[0],
  );
  const isCifra = useStoredPreference(
    `${NOTA_PREF}cifra`,
    false,
    isBoolean,
    storage,
  );
  const intervalFilter = useStoredPreference<number | null>(
    `${NOTA_PREF}intervalo`,
    null,
    isIntervalFilter,
    storage,
  );
  // com filtro salvo, o primeiro exercício já respeita o filtro
  const currentInterval = ref(pickInterval(intervalFilter.value));

  // CLAVE
  const setClave = (value: string) => {
    if (isClaveValue(value)) claveValue.value = value;
  };

  // CIFRA
  const toggleCifra = () => {
    isCifra.value = !isCifra.value;
  };

  // INTERVAL
  const intervalFilterLabel = computed(() =>
    intervalFilter.value === null
      ? 'Aleatório'
      : INTERVALS[intervalFilter.value].name,
  );
  const regenerateInterval = () => {
    currentInterval.value = pickInterval(intervalFilter.value);
  };
  const toggleIntervalFilter = () => {
    intervalFilter.value =
      intervalFilter.value === null
        ? 0
        : intervalFilter.value < INTERVALS.length - 1
          ? intervalFilter.value + 1
          : null;
    regenerateInterval();
  };

  return {
    setClave,
    claveOptions: CLAVE_OPTIONS,
    typeClave,
    toggleCifra,
    isCifra,
    currentInterval,
    regenerateInterval,
    intervalFilterLabel,
    toggleIntervalFilter,
  };
};
