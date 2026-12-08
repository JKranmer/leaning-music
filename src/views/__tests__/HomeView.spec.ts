import { describe, it, expect } from 'vitest';
import { mount, RouterLinkStub } from '@vue/test-utils';
import HomeView from '../HomeView.vue';

const mountHome = () =>
  mount(HomeView, { global: { stubs: { RouterLink: RouterLinkStub } } });

describe('HomeView', () => {
  it('tem título e proposta de valor', () => {
    const wrapper = mountHome();
    expect(wrapper.get('h1').text()).toBe('Harmony');
    expect(wrapper.text()).toContain(
      'Leia partitura mais rápido em 1 minuto por dia, em quatro claves.',
    );
    // D19: o app treina quatro claves, não "qualquer clave"
    expect(wrapper.text()).not.toContain('qualquer clave');
  });

  it('tem um card navegável para cada modo, dentro de uma nav rotulada', () => {
    const wrapper = mountHome();
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Modos de treino');
    const nav = wrapper.get('nav').element;
    const links = wrapper
      .findAllComponents(RouterLinkStub)
      .filter(l => nav.contains(l.element));
    expect(links.map(l => l.props('to'))).toEqual([
      { name: 'chords' },
      { name: 'sequency_notes' },
    ]);
    expect(links[0].text()).toContain('Encontre a nota');
    expect(links[1].text()).toContain('Encontre o acorde');
  });

  it('o "Sobre" é um link de verdade para a página Sobre, fora da nav de modos', () => {
    const wrapper = mountHome();
    const sobre = wrapper
      .findAllComponents(RouterLinkStub)
      .find(l => l.text().includes('Sobre'));
    expect(sobre?.props('to')).toEqual({ name: 'sobre' });
    expect(wrapper.get('nav').text()).not.toContain('Sobre');
  });
});
