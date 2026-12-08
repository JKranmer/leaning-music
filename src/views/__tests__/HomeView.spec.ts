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
      'Leia partitura mais rápido em 1 minuto por dia, em qualquer clave.',
    );
  });

  it('tem um card navegável para cada modo, dentro de uma nav rotulada', () => {
    const wrapper = mountHome();
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Modos de treino');
    const links = wrapper.findAllComponents(RouterLinkStub);
    expect(links.map(l => l.props('to'))).toEqual([
      { name: 'chords' },
      { name: 'sequency_notes' },
    ]);
    expect(links[0].text()).toContain('Encontre a nota');
    expect(links[1].text()).toContain('Encontre o acorde');
  });

  it('não tem mais o item "Sobre" sem link', () => {
    expect(mountHome().text()).not.toContain('Sobre');
  });
});
