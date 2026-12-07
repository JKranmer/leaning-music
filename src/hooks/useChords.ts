import { ref, computed } from 'vue';

const INTERVALS = [
  { steps: 1, name: '2ª' },
  { steps: 2, name: '3ª' },
  { steps: 3, name: '4ª' },
  { steps: 4, name: '5ª' },
  { steps: 5, name: '6ª' },
  { steps: 6, name: '7ª' },
];

// Estado no nível de módulo (singleton) — compartilhado entre todas as instâncias
const optionsClave = [
  { value: 'sol', text: 'Sol', url: 'sol' },
  { value: 'fa', text: 'Fá', url: 'fa' },
  { value: 'do', text: 'Dó (4ª linha)', url: 'do' },
  { value: 'do-line-3', text: 'Dó (3ª linha)', url: 'do' },
];
const typeClave = ref(optionsClave[0]);
const isCifra = ref(false);
const intervalFilter = ref<number | null>(null);
const currentInterval = ref({
  ...INTERVALS[Math.floor(Math.random() * INTERVALS.length)],
});

export const useChords = () => {
  // CLAVE
  const toggleClave = () => {
    switch (typeClave.value.value) {
      case 'sol':
        typeClave.value = optionsClave[1];
        break;
      case 'do-line-3':
        typeClave.value = optionsClave[0];
        break;
      case 'fa':
        typeClave.value = optionsClave[2];
        break;
      case 'do':
        typeClave.value = optionsClave[3];
        break;
    }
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

  const resetState = () => {
    typeClave.value = optionsClave[0];
    isCifra.value = false;
    intervalFilter.value = null;
    regenerateInterval();
  };

  return {
    toggleClave,
    typeClave,
    toggleCifra,
    isCifra,
    currentInterval,
    regenerateInterval,
    intervalFilterLabel,
    resetState,
    toggleIntervalFilter,
  };
};
