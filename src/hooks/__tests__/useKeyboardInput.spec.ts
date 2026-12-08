import { describe, it, expect, vi, afterEach } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount, type VueWrapper } from '@vue/test-utils';
import { useKeyboardInput, isEditableTarget } from '../useKeyboardInput.js';

let wrapper: VueWrapper | null = null;
let ativo = true;
const onNote = vi.fn();

const montar = () => {
  const Comp = defineComponent({
    setup() {
      useKeyboardInput(
        () => ({ isGameActive: ativo, currentPosition: 0, availablePositions: [] }),
        onNote,
      );
      return () => h('div');
    },
  });
  wrapper = mount(Comp, { attachTo: document.body });
};

const keyup = (init: KeyboardEventInit, target: EventTarget = document.body) =>
  target.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, ...init }));

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  onNote.mockClear();
  ativo = true;
  document.body.innerHTML = '';
});

describe('useKeyboardInput', () => {
  it('letra C–B (maiúscula ou minúscula) vira o índice da nota', () => {
    montar();
    keyup({ key: 'c' });
    keyup({ key: 'B' });
    expect(onNote.mock.calls).toEqual([[0], [6]]);
  });

  it('ignora fora da rodada e teclas que não são notas', () => {
    montar();
    keyup({ key: 'H' });
    keyup({ key: 'Enter' });
    ativo = false;
    keyup({ key: 'C' });
    expect(onNote).not.toHaveBeenCalled();
  });

  it.each([
    ['Ctrl', { ctrlKey: true }],
    ['Meta/Cmd', { metaKey: true }],
    ['Alt', { altKey: true }],
  ])('ignora %s + letra (atalho do navegador)', (_nome, mod) => {
    montar();
    keyup({ key: 'c', ...mod });
    keyup({ key: 'F', ...mod });
    expect(onNote).not.toHaveBeenCalled();
  });

  it('Shift + letra continua valendo (é a letra maiúscula)', () => {
    montar();
    keyup({ key: 'D', shiftKey: true });
    expect(onNote).toHaveBeenCalledWith(1);
  });

  it('ignora letras digitadas em campo de texto', () => {
    montar();
    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    document.body.append(input, textarea);
    keyup({ key: 'C' }, input);
    keyup({ key: 'D' }, textarea);
    expect(onNote).not.toHaveBeenCalled();
  });

  it('com foco num rádio ou botão a letra continua valendo', () => {
    montar();
    const radio = document.createElement('input');
    radio.type = 'radio';
    const button = document.createElement('button');
    document.body.append(radio, button);
    keyup({ key: 'E' }, radio);
    keyup({ key: 'G' }, button);
    expect(onNote.mock.calls).toEqual([[2], [4]]);
  });

  it('para de ouvir quando o componente é desmontado', () => {
    montar();
    wrapper!.unmount();
    wrapper = null;
    keyup({ key: 'C' });
    expect(onNote).not.toHaveBeenCalled();
  });
});

describe('isEditableTarget', () => {
  it('reconhece campos editáveis', () => {
    const text = document.createElement('input');
    const search = document.createElement('input');
    search.type = 'search';
    const select = document.createElement('select');
    const div = document.createElement('div');
    div.contentEditable = 'true';
    expect(isEditableTarget(text)).toBe(true);
    expect(isEditableTarget(search)).toBe(true);
    expect(isEditableTarget(select)).toBe(true);
    expect(isEditableTarget(null)).toBe(false);
    expect(isEditableTarget(document.body)).toBe(false);
  });
});
