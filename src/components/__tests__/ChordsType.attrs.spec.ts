import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import ChordsType from '../ChordsType.vue';

describe('ChordsType: atributos repassados pelo pai', () => {
  afterEach(() => vi.restoreAllMocks());

  // D6 (corrigido): o template tinha três raízes com v-if (fragmento), então
  // o `class` que as telas passam não era aplicado e o Vue avisava
  // "Extraneous non-props attributes".
  it('aplica a classe recebida sem aviso do Vue', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(ChordsType, {
      props: { src: 'sol', type: 'sol' },
      attrs: { class: 'absolute sol' },
    });
    expect(warn).not.toHaveBeenCalled();
    expect(wrapper.find('.sol').exists()).toBe(true);
  });

  it.each(['sol', 'fa', 'do'])('src=%s: um único elemento raiz com a classe do pai', src => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(ChordsType, {
      props: { src, type: src },
      attrs: { class: 'absolute marcador' },
    });
    expect(warn).not.toHaveBeenCalled();
    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.classes()).toContain('marcador');
    expect(wrapper.findAll('img')).toHaveLength(1);
  });
});
