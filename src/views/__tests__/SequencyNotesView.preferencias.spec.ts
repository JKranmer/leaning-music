import { describe, it, expect, afterEach } from 'vitest';
import { mount, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import { PREFERENCE_PREFIX } from '../../hooks/useStoredPreference.js';
import SequencyNotesView from '../SequencyNotesView.vue';

let wrapper: VueWrapper | null = null;

const montar = () => {
  wrapper?.unmount();
  wrapper = mount(SequencyNotesView, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
  return wrapper;
};

const botao = (w: VueWrapper, inicio: string) =>
  w.findAll('button').find(b => b.text().trim().startsWith(inicio));

const claveMarcada = (w: VueWrapper) =>
  (w.findAll('input[type="radio"]').find(i => (i.element as HTMLInputElement).checked)
    ?.element as HTMLInputElement | undefined)?.value;

const respostaVisivel = (w: VueWrapper) =>
  w.get('[aria-label="Mostrar resposta"]').attributes('aria-pressed');

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
});

describe('Encontre o acorde: preferências lembradas entre visitas (U1)', () => {
  it('quem nunca escolheu nada vê os padrões de sempre', () => {
    const w = montar();
    expect(claveMarcada(w)).toBe('sol');
    expect(botao(w, 'Cifra:')!.text()).toContain('não');
    expect(botao(w, 'Dificuldade:')!.text()).toContain('Fácil');
    expect(botao(w, 'Estado:')!.text()).toContain('Todos');
    expect(respostaVisivel(w)).toBe('false');
  });

  it('clave, cifra, dificuldade e estado voltam iguais ao remontar', async () => {
    let w = montar();
    await w.get('input[value="do"]').setValue();
    await botao(w, 'Cifra:')!.trigger('click');
    await botao(w, 'Dificuldade:')!.trigger('click'); // Fácil → Médio
    await botao(w, 'Estado:')!.trigger('click'); // Todos → Fundamental

    w = montar();
    expect(claveMarcada(w)).toBe('do');
    expect(botao(w, 'Cifra:')!.text()).toContain('sim');
    expect(botao(w, 'Dificuldade:')!.text()).toContain('Médio');
    expect(botao(w, 'Estado:')!.text()).toContain('Fundamental');
  });

  it('as preferências do acorde não vazam para a tela de nota (chaves por tela)', async () => {
    const w = montar();
    await w.get('input[value="fa"]').setValue();
    expect(localStorage.getItem(`${PREFERENCE_PREFIX}acorde:clave`)).toBe('"fa"');
    expect(localStorage.getItem(`${PREFERENCE_PREFIX}nota:clave`)).toBeNull();
  });

  it('"mostrar resposta" começa sempre desligada, mesmo depois de ligada', async () => {
    let w = montar();
    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    w = montar();
    expect(respostaVisivel(w)).toBe('false');
  });

  it('valores salvos inválidos são ignorados e a tela usa os padrões', () => {
    localStorage.setItem(`${PREFERENCE_PREFIX}acorde:clave`, '42');
    localStorage.setItem(`${PREFERENCE_PREFIX}acorde:dificuldade`, '"hard"');
    localStorage.setItem(`${PREFERENCE_PREFIX}acorde:estado`, '{x');
    const w = montar();
    expect(claveMarcada(w)).toBe('sol');
    expect(botao(w, 'Dificuldade:')!.text()).toContain('Fácil');
    expect(botao(w, 'Estado:')!.text()).toContain('Todos');
  });
});
