import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import ChordsType from '../ChordsType.vue';

describe('ChordsType: atributos repassados pelo pai', () => {
  afterEach(() => vi.restoreAllMocks());

  // Defeito conhecido (triagem do Theo, item c): o template tem três raízes
  // com v-if (fragmento), então o `class` que as telas passam
  // (`class="absolute" :class="typeClave.value"`) não é aplicado e o Vue
  // avisa "Extraneous non-props attributes". Quando for corrigido, troque
  // `it.fails` por `it`.
  it.fails('aplica a classe recebida sem aviso do Vue', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(ChordsType, {
      props: { src: 'sol', type: 'sol' },
      attrs: { class: 'absolute sol' },
    });
    expect(warn).not.toHaveBeenCalled();
    expect(wrapper.find('.sol').exists()).toBe(true);
  });
});
