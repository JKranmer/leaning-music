import { describe, it, expect } from 'vitest';
import * as Tone from 'tone';
import { Synth, playedNotes } from '../stubs/tone.js';
import { useAudio } from '../../hooks/useAudio.js';

describe('dublê do Tone.js nos testes', () => {
  it('`tone` resolve para o dublê, sem vi.mock', () => {
    expect(Tone.Synth).toBe(Synth);
  });

  it('useAudio toca pelo dublê quando o volume está ligado', () => {
    const audio = useAudio();
    audio.playNote('A4');
    expect(playedNotes).not.toHaveBeenCalled();
    audio.toggleVolume();
    audio.playNote('A4');
    expect(playedNotes).toHaveBeenCalledWith('A4');
  });

  it('o registro de notas começa limpo em cada teste', () => {
    expect(playedNotes).not.toHaveBeenCalled();
  });
});
