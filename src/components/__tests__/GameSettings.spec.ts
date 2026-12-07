import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import GameSettings from '../GameSettings.vue';
import { CLAVE_OPTIONS } from '../../common/claves.js';

const baseProps = {
  typeClave: CLAVE_OPTIONS[0],
  claveOptions: CLAVE_OPTIONS,
  isCifra: false,
  hasVolume: false,
  hasAnswer: true,
  isStart: false,
};

describe('GameSettings', () => {
  it('renderiza os controles como <button type="button">, sem <p> clicável', () => {
    const wrapper = mount(GameSettings, { props: baseProps });
    const buttons = wrapper.findAll('button');
    // cifra, modo, som, resposta (a clave é um grupo de rádios)
    expect(buttons).toHaveLength(4);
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
    await wrapper.get('input[value="fa"]').setValue();
    await byText('Cifra').trigger('click');
    await byText('Modo').trigger('click');
    await wrapper.get('[aria-label="Som"]').trigger('click');
    await wrapper.get('[aria-label="Mostrar resposta"]').trigger('click');
    expect(Object.keys(wrapper.emitted())).toEqual(
      expect.arrayContaining([
        'set-clave',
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
    const controls = wrapper.findAll('button, input');
    expect(controls.length).toBeGreaterThan(4);
    controls.forEach(c => expect(c.attributes('disabled')).toBeDefined());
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
