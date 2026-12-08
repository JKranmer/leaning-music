import { computed } from 'vue';
import {
  CLAVE_OPTIONS,
  findClave,
  isClaveValue,
  type ClaveOption,
} from '@/common/claves.js';
import {
  defaultStorage,
  isBoolean,
  PREFERENCE_PREFIX,
  useStoredPreference,
} from './useStoredPreference.js';

/** Prefixo das preferências da tela "Encontre o acorde". */
export const ACORDE_PREF = `${PREFERENCE_PREFIX}acorde:`;

const difficultyLevels = [
  { value: 'easy', text: 'Fácil', description: '7 acordes principais' },
  { value: 'medium', text: 'Médio', description: 'Acordes com inversões' },
];

const chordStates = [
  {
    value: 'fundamental',
    text: 'Fundamental',
    description: 'Tônica no baixo',
  },
  { value: 'inversion', text: 'Inversão', description: '1ª + 2ª Inversão' },
  { value: 'all', text: 'Todos', description: 'Fundamental + Inversão' },
];

type Option = (typeof difficultyLevels)[number];

/** Validador de um valor salvo que precisa estar entre as opções. */
const oneOf =
  (options: readonly Option[]) =>
  (value: unknown): value is string =>
    options.some(option => option.value === value);

/** Próxima opção da lista (volta ao início depois da última). */
const nextValue = (options: readonly Option[], current: string): string => {
  const index = options.findIndex(option => option.value === current);
  return options[(index + 1) % options.length].value;
};

// Clave, cifra, dificuldade e estado do acorde são lembrados entre visitas
// (U1); sem nada salvo, começa em Sol, sem cifra, Fácil e Todos.
export const useSequencyNotes = (
  storage: Storage | null = defaultStorage(),
) => {
  // CLAVE
  const claveValue = useStoredPreference<ClaveOption['value']>(
    `${ACORDE_PREF}clave`,
    CLAVE_OPTIONS[0].value,
    isClaveValue,
    storage,
  );
  const typeClave = computed(
    () => findClave(claveValue.value) ?? CLAVE_OPTIONS[0],
  );
  const setClave = (value: string) => {
    if (isClaveValue(value)) claveValue.value = value;
  };

  // CIFRA
  const isCifra = useStoredPreference(
    `${ACORDE_PREF}cifra`,
    false,
    isBoolean,
    storage,
  );
  const toggleCifra = () => {
    isCifra.value = !isCifra.value;
  };

  // NÍVEIS DE DIFICULDADE
  const difficultyValue = useStoredPreference(
    `${ACORDE_PREF}dificuldade`,
    difficultyLevels[0].value,
    oneOf(difficultyLevels),
    storage,
  );
  const currentDifficulty = computed(
    () =>
      difficultyLevels.find(level => level.value === difficultyValue.value) ??
      difficultyLevels[0],
  );
  const toggleDifficulty = () => {
    difficultyValue.value = nextValue(difficultyLevels, difficultyValue.value);
  };

  // ESTADO DO ACORDE (Fundamental ou Inversão); padrão: Todos
  const chordStateValue = useStoredPreference(
    `${ACORDE_PREF}estado`,
    chordStates[2].value,
    oneOf(chordStates),
    storage,
  );
  const currentChordState = computed(
    () =>
      chordStates.find(state => state.value === chordStateValue.value) ??
      chordStates[2],
  );
  const toggleChordState = () => {
    chordStateValue.value = nextValue(chordStates, chordStateValue.value);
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
