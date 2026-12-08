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

  it('D12: na pausa de revelação sinaliza "aguarde" sem tirar o foco', async () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: true, isCifra: false, revealedIndex: 2, isHolding: true },
    });
    const grupo = wrapper.get('[data-holding="true"]');
    expect(grupo.attributes('aria-busy')).toBe('true');
    const buttons = wrapper.findAll('button');
    buttons.forEach(b => {
      expect(b.attributes('aria-disabled')).toBe('true');
      // continua focável: não usa disabled nativo
      expect(b.attributes('disabled')).toBeUndefined();
      expect(b.classes()).toContain('cursor-wait');
    });
    // os outros botões ficam apagados; o da resposta certa segue destacado
    expect(buttons[0].classes()).toContain('opacity-50');
    expect(buttons[2].classes()).not.toContain('opacity-50');
    expect(buttons[2].classes()).toContain('ring-4');
    await buttons[2].trigger('click');
    expect(wrapper.emitted('noteSelected')).toBeUndefined();
  });

  it('D12: fora da pausa não há aria-disabled nem aparência de espera', () => {
    const wrapper = mount(NotesButtonGroup, {
      props: { isStart: true, isCifra: false, isHolding: false },
    });
    expect(wrapper.find('[data-holding]').exists()).toBe(false);
    wrapper.findAll('button').forEach(b => {
      expect(b.attributes('aria-disabled')).toBeUndefined();
      expect(b.classes()).not.toContain('cursor-wait');
      expect(b.classes()).not.toContain('opacity-50');
    });
  });
});
