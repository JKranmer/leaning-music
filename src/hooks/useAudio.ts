import { ref, type Ref } from 'vue';
import * as Tone from 'tone';

/**
 * Som opcional. `hasVolume` pode vir de fora (ex.: preferência lembrada
 * entre visitas); por padrão começa desligado. Mesmo lembrado como ligado,
 * a nota só toca em resposta a uma ação do usuário (Iniciar, responder,
 * ouvir de novo), então a política de autoplay continua valendo.
 */
export const useAudio = (hasVolume: Ref<boolean> = ref(false)) => {
  const synth = new Tone.Synth().toDestination();

  const toggleVolume = (): void => {
    hasVolume.value = !hasVolume.value;
  };

  const playNote = (noteName: string): void => {
    if (hasVolume.value && noteName) {
      synth.triggerAttackRelease(noteName, '4n');
    }
  };

  return {
    hasVolume,
    toggleVolume,
    playNote,
  };
};
