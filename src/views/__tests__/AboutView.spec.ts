import { describe, it, expect } from 'vitest';
import { mount, RouterLinkStub } from '@vue/test-utils';
import AboutView from '../AboutView.vue';

const mountAbout = () =>
  mount(AboutView, { global: { stubs: { RouterLink: RouterLinkStub } } });

describe('AboutView', () => {
  it('tem um título único e link de volta para a Home', () => {
    const wrapper = mountAbout();
    expect(wrapper.findAll('h1')).toHaveLength(1);
    expect(wrapper.get('h1').text()).toBe('Sobre o Harmony');
    const back = wrapper.getComponent(RouterLinkStub);
    expect(back.props('to')).toEqual({ name: 'home' });
    expect(back.text()).toContain('Início');
  });

  it('diz quem fez: nome, formação e relação com a música', () => {
    const text = mountAbout().get('section[aria-labelledby="sobre-autor"]').text();
    expect(text).toContain('Jonathas Kranmer Silva');
    expect(text).toContain('desenvolvedor fullstack');
    expect(text).toContain('Sistemas para Internet');
    expect(text).toContain('IA e Automação');
    expect(text).toContain('desde os 5 anos');
    expect(text).toContain('trompete');
    expect(text).toContain('piano');
  });

  it('explica a motivação: outras claves e instrumentos harmônicos', () => {
    const text = mountAbout().get('section[aria-labelledby="sobre-motivo"]').text();
    expect(text).toContain('outras claves');
    expect(text).toContain('instrumentos harmônicos');
  });

  it('D17/D18: não traz afirmações que o autor não fez e descreve a revisão com precisão', () => {
    const wrapper = mountAbout();
    const text = wrapper.text();
    expect(text).not.toContain('chegando aos');
    expect(text).not.toContain('poucos minutos');
    expect(text).not.toContain('além da clave de Sol');
    expect(text).not.toContain('uma nota por vez');
    expect(text).not.toContain('ficar automática');
    expect(wrapper.get('header').text()).toContain(
      'Um treino rápido de leitura de partitura, em quatro claves.',
    );
    // D19: o app treina quatro claves, não "qualquer clave"
    expect(wrapper.text()).not.toContain('qualquer clave');
    const revisao = wrapper
      .findAll('section[aria-labelledby="sobre-materias"] li')
      .find(li => li.get('h3').text() === 'Revisão dos erros')!;
    expect(revisao.text()).toContain('rodada de leitura em Encontre a nota');
  });

  it('lista as matérias que o app aborda', () => {
    const section = mountAbout().get('section[aria-labelledby="sobre-materias"]');
    const titles = section.findAll('h3').map(h => h.text());
    expect(titles).toEqual([
      'Claves',
      'Leitura de notas na pauta',
      'Nomes e cifras',
      'Intervalos',
      'Acordes (tríades)',
      'Revisão dos erros',
    ]);
    expect(section.text()).toContain('Dó na 3ª linha');
    expect(section.text()).toContain('Dó na 4ª linha');
  });

  it('cada seção é rotulada pelo seu título', () => {
    const wrapper = mountAbout();
    for (const section of wrapper.findAll('section')) {
      const id = section.attributes('aria-labelledby');
      expect(wrapper.find(`#${id}`).element.tagName).toBe('H2');
    }
  });

  it('tem o LinkedIn e o GitHub, abrindo em nova aba com segurança e aviso', () => {
    const anchors = mountAbout().findAll('section[aria-labelledby="sobre-contato"] a');
    expect(anchors.map(a => a.attributes('href'))).toEqual([
      'https://www.linkedin.com/in/jonathas-kranmer-silva/',
      'https://github.com/JKranmer/leaning-music',
    ]);
    for (const a of anchors) {
      expect(a.attributes('target')).toBe('_blank');
      expect(a.attributes('rel')).toBe('noopener noreferrer');
      expect(a.text()).toContain('(abre em nova aba)');
    }
  });
});
