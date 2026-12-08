import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ChordsType from '../ChordsType.vue';

describe('ChordsType', () => {
  it.each([
    ['sol', 'sol', 'Clave de Sol'],
    ['fa', 'fa', 'Clave de Fá'],
    ['do', 'do', 'Clave de Dó (4ª linha)'],
    ['do', 'do-line-3', 'Clave de Dó (3ª linha)'],
  ])('src=%s type=%s tem alt "%s"', (src, type, alt) => {
    const wrapper = mount(ChordsType, { props: { src, type } });
    const imgs = wrapper.findAll('img');
    expect(imgs).toHaveLength(1);
    expect(imgs[0].attributes('alt')).toBe(alt);
  });
});
