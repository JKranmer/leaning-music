import { ref, computed } from 'vue';
import { CLAVE_OPTIONS, findClave } from '../common/claves.js';

const INTERVALS = [
  { steps: 1, name: '2ª' },
  { steps: 2, name: '3ª' },
  { steps: 3, name: '4ª' },
  { steps: 4, name: '5ª' },
  { steps: 5, name: '6ª' },
  { steps: 6, name: '7ª' },
];

const randomInterval = () => ({
  ...INTERVALS[Math.floor(Math.random() * INTERVALS.length)],
});

// Estado por instância, como no useSequencyNotes: cada montagem da tela
// começa com Sol, sem cifra e intervalo aleatório, sem precisar de reset.
export const useChords = () => {
  const typeClave = ref(CLAVE_OPTIONS[0]);
  const isCifra = ref(false);
  const intervalFilter = ref<number | null>(null);
  const currentInterval = ref(randomInterval());

  // CLAVE
  const setClave = (value: string) => {
    const option = findClave(value);
    if (option) typeClave.value = option;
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
    const idx =
      intervalFilter.value !== null
        ? intervalFilter.value
        : Math.floor(Math.random() * INTERVALS.length);
    currentInterval.value = { ...INTERVALS[idx] };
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
