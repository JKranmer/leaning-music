import { describe, it, expect, vi, afterEach } from 'vitest';
import { h } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { AllLabelPositionNotasFa } from '../../common/AllPositionNotas.js';
import { useChords } from '../../hooks/useChords.js';

const playNote = vi.fn();
vi.mock('tone', () => ({
  Synth: class {
    toDestination() {
      return this;
    }
    triggerAttackRelease(name: string) {
      playNote(name);
    }
  },
}));

const { default: GameContainer } = await import('../GameContainer.vue');

type Slot = {
  toggleStart: () => void;
  onNoteSelected: (i: number) => void;
  audio: { toggleVolume: () => void };
  gameState: { gameState: { value: { currentPosition: number } } };
};

let wrapper: VueWrapper | null = null;
let api: Slot;

const montar = (props: Record<string, unknown>) => {
  wrapper = mount(GameContainer, {
    props: props as never,
    slots: {
      default: (scope: Slot) => {
        api = scope;
        return h('div');
      },
    },
  });
  return wrapper;
};

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  playNote.mockClear();
});

describe('GameContainer: clave recebida por prop (D8)', () => {
  it('toca a nota na clave da prop, não na clave global do useChords', async () => {
    useChords().setClave('sol'); // estado global diferente da prop
    montar({ clave: 'fa' });
    api.audio.toggleVolume();
    api.toggleStart();
    await flushPromises();
    const pos = api.gameState.gameState.value.currentPosition;
    expect(playNote).toHaveBeenLastCalledWith(AllLabelPositionNotasFa[pos]);
  });

  it('emite validateNote com a clave da prop', async () => {
    useChords().setClave('sol');
    const w = montar({ clave: 'do-line-3' });
    api.toggleStart();
    await flushPromises();
    api.onNoteSelected(2);
    const [[indice, , clave]] = w.emitted('validateNote') as [number, unknown, string][];
    expect(indice).toBe(2);
    expect(clave).toBe('do-line-3');
  });

  it('na lógica customizada (acordes) não toca a nota do sorteio interno', async () => {
    montar({ clave: 'fa', useCustomEndGameLogic: true, totalExercises: 21 });
    api.audio.toggleVolume();
    api.toggleStart();
    await flushPromises();
    expect(playNote).not.toHaveBeenCalled();
  });
});
