import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ClaveSelector from '../ClaveSelector.vue';
import { CLAVE_OPTIONS } from '../../common/claves.js';

describe('ClaveSelector', () => {
  it('mostra as 4 claves ao mesmo tempo como grupo de rádios rotulado', () => {
    const wrapper = mount(ClaveSelector, {
      props: { options: CLAVE_OPTIONS, modelValue: 'sol' },
    });
    expect(wrapper.get('fieldset legend').text()).toBe('Clave');
    const radios = wrapper.findAll('input[type="radio"]');
    expect(radios.map(r => r.attributes('aria-label'))).toEqual([
      'Clave de Sol',
      'Clave de Fá',
      'Clave de Dó (4ª linha)',
      'Clave de Dó (3ª linha)',
    ]);
    expect(new Set(radios.map(r => r.attributes('name'))).size).toBe(1);
  });

  it('marca a clave selecionada (checked e ✓ visível)', () => {
    const wrapper = mount(ClaveSelector, {
      props: { options: CLAVE_OPTIONS, modelValue: 'do' },
    });
    const checked = wrapper
      .findAll('input')
      .filter(i => (i.element as HTMLInputElement).checked);
    expect(checked).toHaveLength(1);
    expect(checked[0].attributes('value')).toBe('do');
    expect(wrapper.text()).toContain('✓Dó 4ª linha');
  });

  it('emite update:modelValue ao escolher outra clave', async () => {
    const wrapper = mount(ClaveSelector, {
      props: { options: CLAVE_OPTIONS, modelValue: 'sol' },
    });
    await wrapper.get('input[value="do-line-3"]').setValue();
    expect(wrapper.emitted('update:modelValue')).toEqual([['do-line-3']]);
  });

  it('desabilita todas as opções quando disabled', () => {
    const wrapper = mount(ClaveSelector, {
      props: { options: CLAVE_OPTIONS, modelValue: 'sol', disabled: true },
    });
    wrapper
      .findAll('input')
      .forEach(i => expect(i.attributes('disabled')).toBeDefined());
  });
});
