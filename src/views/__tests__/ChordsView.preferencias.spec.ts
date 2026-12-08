import { describe, it, expect, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import { PREFERENCE_PREFIX } from '../../hooks/useStoredPreference.js';
import { STORAGE_PREFIX } from '../../hooks/useBestScore.js';
import { notas, ClaveLabel } from '../../common/AllPositionNotas.js';
import { playedNotes } from '../../test/stubs/tone.js';
import ChordsView from '../ChordsView.vue';

let wrapper: VueWrapper | null = null;

const montar = () => {
  wrapper?.unmount();
  wrapper = mount(ChordsView, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
  return wrapper;
};

const botao = (w: VueWrapper, inicio: string) =>
  w.findAll('button').find(b => b.text().trim().startsWith(inicio));

const pressionado = (w: VueWrapper, rotulo: string) =>
  w.get(`[aria-label="${rotulo}"]`).attributes('aria-pressed');

const claveMarcada = (w: VueWrapper) =>
  (w.findAll('input[type="radio"]').find(i => (i.element as HTMLInputElement).checked)
    ?.element as HTMLInputElement | undefined)?.value;

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
});

describe('Encontre a nota: preferências lembradas entre visitas (U1)', () => {
  it('quem nunca escolheu nada vê os padrões de sempre', () => {
    const w = montar();
    expect(claveMarcada(w)).toBe('sol');
    expect(botao(w, 'Cifra:')!.text()).toContain('não');
    expect(botao(w, 'Modo:')!.text()).toContain('Leitura');
    expect(botao(w, 'Intervalo:')).toBeUndefined();
    expect(pressionado(w, 'Som')).toBe('false');
    expect(pressionado(w, 'Mostrar resposta')).toBe('false');
  });

  it('clave, cifra, som, modo e filtro de intervalo voltam iguais ao remontar', async () => {
    let w = montar();
    await w.get('input[value="do-line-3"]').setValue();
    await botao(w, 'Cifra:')!.trigger('click');
    await w.get('[aria-label="Som"]').trigger('click');
    await botao(w, 'Modo:')!.trigger('click');
    await botao(w, 'Intervalo:')!.trigger('click'); // Aleatório → 2ª
    await botao(w, 'Intervalo:')!.trigger('click'); // 2ª → 3ª

    w = montar();
    expect(claveMarcada(w)).toBe('do-line-3');
    expect(botao(w, 'Cifra:')!.text()).toContain('sim');
    expect(pressionado(w, 'Som')).toBe('true');
    expect(botao(w, 'Modo:')!.text()).toContain('Intervalo');
    expect(botao(w, 'Intervalo:')!.text()).toContain('3ª');
  });

  it('o filtro salvo vale já no primeiro exercício (sem sorteio aleatório)', async () => {
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:modo`, JSON.stringify('intervalo'));
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:intervalo`, JSON.stringify(4));
    const w = montar();
    await botao(w, 'Iniciar')!.trigger('click');
    await flushPromises();
    expect(w.get('strong.text-teal-300').text()).toBe('6ª');
  });

  it('"mostrar resposta" começa sempre desligada, mesmo depois de ligada', async () => {
    let w = montar();
    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    expect(pressionado(w, 'Mostrar resposta')).toBe('true');

    w = montar();
    expect(pressionado(w, 'Mostrar resposta')).toBe('false');
  });

  it('valores salvos inválidos são ignorados e a tela usa os padrões', () => {
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:clave`, JSON.stringify('lua'));
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:cifra`, '"sim"');
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:som`, '{quebrado');
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:modo`, JSON.stringify(1));
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:intervalo`, JSON.stringify(9));
    const w = montar();
    expect(claveMarcada(w)).toBe('sol');
    expect(botao(w, 'Cifra:')!.text()).toContain('não');
    expect(pressionado(w, 'Som')).toBe('false');
    expect(botao(w, 'Modo:')!.text()).toContain('Leitura');
  });

  it('com a clave lembrada, o recorde é gravado nessa clave', async () => {
    let w = montar();
    await w.get('input[value="fa"]').setValue();
    w = montar();
    await botao(w, 'Iniciar')!.trigger('click');
    await flushPromises();
    for (let i = 0; i < 19; i++) {
      const el = w.get('.rounded-full.bg-slate-50').element as HTMLElement;
      const pos = Number.parseInt(el.style.top, 10);
      const idx = notas.findIndex(n =>
        (n[ClaveLabel.fa as keyof (typeof notas)[0]] as number[]).includes(pos),
      );
      document.body.dispatchEvent(
        new KeyboardEvent('keyup', { key: notas[idx].cifra, bubbles: true }),
      );
      await flushPromises();
    }
    expect(localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:fa`)).not.toBeNull();
    expect(localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`)).toBeNull();
  });

  it('som lembrado como ligado só toca depois do clique em Iniciar', async () => {
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:som`, 'true');
    const w = montar();
    await flushPromises();
    expect(playedNotes).not.toHaveBeenCalled();
    await botao(w, 'Iniciar')!.trigger('click');
    expect(playedNotes).toHaveBeenCalledTimes(1);
  });
});
