import { ref } from 'vue';
import { CLAVE_OPTIONS, findClave } from '@/common/claves.js';

export const useSequencyNotes = () => {
  // CLAVE
  const typeClave = ref(CLAVE_OPTIONS[0]);
  const setClave = (value: string) => {
    const option = findClave(value);
    if (option) typeClave.value = option;
  };

  // CIFRA
  const isCifra = ref(false);
  const toggleCifra = () => {
    isCifra.value = !isCifra.value;
  };

  // NÍVEIS DE DIFICULDADE
  const difficultyLevels = [
    { value: 'easy', text: 'Fácil', description: '7 acordes principais' },
    { value: 'medium', text: 'Médio', description: 'Acordes com inversões' },
  ];
  const currentDifficulty = ref(difficultyLevels[0]);
  const toggleDifficulty = () => {
    const currentIndex = difficultyLevels.findIndex(
      level => level.value === currentDifficulty.value.value,
    );
    const nextIndex = (currentIndex + 1) % difficultyLevels.length;
    currentDifficulty.value = difficultyLevels[nextIndex];
  };

  // ESTADO DO ACORDE (Fundamental ou Inversão)
  const chordStates = [
    {
      value: 'fundamental',
      text: 'Fundamental',
      description: 'Tônica no baixo',
    },
    { value: 'inversion', text: 'Inversão', description: '1ª + 2ª Inversão' },
    { value: 'all', text: 'Todos', description: 'Fundamental + Inversão' },
  ];
  const currentChordState = ref(chordStates[2]); // Padrão: Todos
  const toggleChordState = () => {
    const currentIndex = chordStates.findIndex(
      state => state.value === currentChordState.value.value,
    );
    const nextIndex = (currentIndex + 1) % chordStates.length;
    currentChordState.value = chordStates[nextIndex];
  };

  return {
    setClave,
    claveOptions: CLAVE_OPTIONS,
    typeClave,
    toggleCifra,
    isCifra,
    currentDifficulty,
    toggleDifficulty,
    difficultyLevels,
    currentChordState,
    toggleChordState,
    chordStates,
  };
};
