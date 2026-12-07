import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import GameSettings from '../GameSettings.vue';

const baseProps = {
  typeClave: { text: 'Sol', value: 'sol', url: 'sol' },
  isCifra: false,
  hasVolume: false,
  hasAnswer: true,
  isStart: false,
};

describe('GameSettings', () => {
  it('renderiza os controles como <button type="button">, sem <p> clicável', () => {
    const wrapper = mount(GameSettings, { props: baseProps });
    const buttons = wrapper.findAll('button');
    // clave, cifra, modo, som, resposta
    expect(buttons).toHaveLength(5);
    buttons.forEach(b => expect(b.attributes('type')).toBe('button'));
    expect(wrapper.findAll('p')).toHaveLength(0);
  });

  it('toggles anunciam o estado com aria-pressed', () => {
    const wrapper = mount(GameSettings, { props: baseProps });
    const cifra = wrapper.findAll('button').find(b => b.text().includes('Cifra'))!;
    expect(cifra.attributes('aria-pressed')).toBe('false');
    expect(wrapper.get('[aria-label="Som"]').attributes('aria-pressed')).toBe('false');
    expect(
      wrapper.get('[aria-label="Mostrar resposta"]').attributes('aria-pressed'),
    ).toBe('true');
  });

  it('emite os eventos ao clicar', async () => {
    const wrapper = mount(GameSettings, { props: baseProps });
    const byText = (t: string) =>
      wrapper.findAll('button').find(b => b.text().includes(t))!;
    await byText('Clave').trigger('click');
    await byText('Cifra').trigger('click');
    await byText('Modo').trigger('click');
    await wrapper.get('[aria-label="Som"]').trigger('click');
    await wrapper.get('[aria-label="Mostrar resposta"]').trigger('click');
    expect(Object.keys(wrapper.emitted())).toEqual(
      expect.arrayContaining([
        'toggle-clave',
        'toggle-cifra',
        'toggle-interval-mode',
        'toggle-volume',
        'toggle-answer',
      ]),
    );
  });

  it('desabilita todos os controles durante a rodada', async () => {
    const wrapper = mount(GameSettings, {
      props: { ...baseProps, isStart: true },
    });
    const buttons = wrapper.findAll('button');
    buttons.forEach(b => expect(b.attributes('disabled')).toBeDefined());
    await buttons[0].trigger('click');
    expect(wrapper.emitted('toggle-clave')).toBeUndefined();
  });

  it('mostra dificuldade e estado no modo acordes, sem som nem modo', () => {
    const wrapper = mount(GameSettings, {
      props: {
        ...baseProps,
        currentDifficulty: { value: 'easy', text: 'Fácil', description: '' },
        currentChordState: { value: 'all', text: 'Todos', description: '' },
      },
    });
    const text = wrapper.text();
    expect(text).toContain('Dificuldade');
    expect(text).toContain('Estado');
    expect(text).not.toContain('Modo');
    expect(wrapper.find('[aria-label="Som"]').exists()).toBe(false);
  });
});
