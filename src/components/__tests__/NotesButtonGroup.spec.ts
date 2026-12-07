import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import NotesButtonGroup from '../NotesButtonGroup.vue';

describe('NotesButtonGroup', () => {
  it('mostra os 7 nomes e emite o índice ao clicar', async () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: true, isCifra: false },
    });
    const buttons = wrapper.findAll('button');
    expect(buttons.map(b => b.text().replace(/[A-G]$/, '').trim())).toEqual([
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
    expect(revealed[0].text()).toMatch(/^Lá/);
    expect(revealed[0].classes()).toContain('ring-4');
  });

  it('com a cifra desligada mostra a tecla de atalho em cada botão', () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: true, isCifra: false },
    });
    const shortcuts = wrapper.findAll('[data-shortcut]');
    expect(shortcuts.map(s => s.text())).toEqual([
      'C',
      'D',
      'E',
      'F',
      'G',
      'A',
      'B',
    ]);
    shortcuts.forEach(s => expect(s.attributes('aria-hidden')).toBe('true'));
    expect(
      wrapper.findAll('button').map(b => b.attributes('aria-keyshortcuts')),
    ).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
  });

  it('com a cifra ligada não repete a letra no canto', () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: true, isCifra: true },
    });
    expect(wrapper.findAll('[data-shortcut]')).toHaveLength(0);
    expect(wrapper.findAll('button').map(b => b.text())).toEqual([
      'C',
      'D',
      'E',
      'F',
      'G',
      'A',
      'B',
    ]);
  });
});
