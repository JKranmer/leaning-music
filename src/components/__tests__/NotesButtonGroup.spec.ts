import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import NotesButtonGroup from '../NotesButtonGroup.vue';

describe('NotesButtonGroup', () => {
  it('mostra os 7 nomes e emite o índice ao clicar', async () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: true, isCifra: false },
    });
    const buttons = wrapper.findAll('button');
    expect(buttons.map(b => b.text())).toEqual([
      'Dó',
      'Ré',
      'Mi',
      'Fá',
      'Sol',
      'Lá',
      'Si',
    ]);
    await buttons[3].trigger('click');
    expect(wrapper.emitted('noteSelected')).toEqual([[3]]);
  });

  it('desabilita os botões fora da rodada', () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: false, isCifra: true },
    });
    wrapper
      .findAll('button')
      .forEach(b => expect(b.attributes('disabled')).toBeDefined());
  });

  it('destaca só o botão da nota certa depois de um erro', () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: true, isCifra: false, revealedIndex: 5 },
    });
    const revealed = wrapper.findAll('[data-revealed="true"]');
    expect(revealed).toHaveLength(1);
    expect(revealed[0].text()).toBe('Lá');
    expect(revealed[0].classes()).toContain('ring-4');
  });
});
