import { beforeEach } from 'vitest';
import { playedNotes } from './stubs/tone.js';

beforeEach(() => {
  playedNotes.mockClear();
  // recordes e preferências ficam no localStorage: cada teste começa limpo,
  // para uma tela não herdar a clave, a cifra ou o som de outro teste
  localStorage.clear();
});
