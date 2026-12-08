/**
 * Dublê do Tone.js para os testes (o Tone real precisa de Web Audio, que o
 * jsdom não tem). O vitest.config.ts faz `tone` resolver para este arquivo,
 * então nenhum teste carrega o Tone real, com ou sem `vi.mock`.
 *
 * `playedNotes` registra o nome de cada nota tocada; o setup dos testes
 * limpa o registro antes de cada teste.
 */
import { vi } from 'vitest';

export const playedNotes = vi.fn<(note: string) => void>();

export class Synth {
  toDestination(): this {
    return this;
  }

  triggerAttackRelease(note: string): this {
    playedNotes(note);
    return this;
  }
}
