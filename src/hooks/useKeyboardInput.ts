import { onMounted, onUnmounted } from 'vue';
import { notas } from '../common/AllPositionNotas.js';

interface GameState {
  isGameActive: boolean;
  currentPosition: number;
  availablePositions: number[];
}

// Tipos de <input> em que o usuário digita texto; neles a letra é do campo.
const NON_TEXT_INPUTS = new Set([
  'radio',
  'checkbox',
  'button',
  'submit',
  'reset',
  'range',
  'color',
  'file',
  'image',
]);

/** O alvo é um campo onde digitar uma letra tem outro significado? */
export const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLSelectElement) return true;
  if (target instanceof HTMLInputElement) {
    return !NON_TEXT_INPUTS.has(target.type);
  }
  return false;
};

export const useKeyboardInput = (
  gameState: () => GameState,
  onNoteSelected: (noteIndex: number) => void,
) => {
  const handleKeyPress = (event: KeyboardEvent): void => {
    if (!gameState().isGameActive) return;
    // Ctrl+C, Cmd+F, Alt+… são atalhos do navegador/sistema, não respostas
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // letra digitada num campo de texto pertence ao campo
    if (isEditableTarget(event.target)) return;

    const pressedKey = event.key.toUpperCase();
    const noteIndex = notas.findIndex(nota => nota.cifra === pressedKey);

    if (noteIndex !== -1) {
      event.preventDefault();
      onNoteSelected(noteIndex);
    }
  };

  onMounted(() => {
    const body = document.querySelector('body') as HTMLBodyElement;
    if (body) {
      body.addEventListener('keyup', handleKeyPress);
    }
  });

  onUnmounted(() => {
    const body = document.querySelector('body') as HTMLBodyElement;
    if (body) {
      body.removeEventListener('keyup', handleKeyPress);
    }
  });
};
