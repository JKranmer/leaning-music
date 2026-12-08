import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import { PREFERENCE_PREFIX, defaultStorage } from '../../hooks/useStoredPreference.js';
import { useChords } from '../../hooks/useChords.js';
import ChordsView from '../ChordsView.vue';
import SequencyNotesView from '../SequencyNotesView.vue';

// Theo (U1): storage bloqueado de verdade na tela, não só no hook.
let wrapper: VueWrapper | null = null;

const montar = (comp: typeof ChordsView) => {
  wrapper?.unmount();
  wrapper = mount(comp, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
  return wrapper;
};

const claveMarcada = (w: VueWrapper) =>
  (w.findAll('input[type="radio"]').find(i => (i.element as HTMLInputElement).checked)
    ?.element as HTMLInputElement | undefined)?.value;

const botao = (w: VueWrapper, inicio: string) =>
  w.findAll('button').find(b => b.text().trim().startsWith(inicio));

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  vi.restoreAllMocks();
});

describe('U1: storage bloqueado ou cheio nas telas', () => {
  it('acesso a window.localStorage que lança: defaultStorage devolve null e as telas abrem com os padrões', async () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('bloqueado', 'SecurityError');
    });
    expect(defaultStorage()).toBeNull();
    for (const comp of [ChordsView, SequencyNotesView]) {
      const w = montar(comp);
      expect(claveMarcada(w)).toBe('sol');
      await w.get('input[value="fa"]').setValue();
      expect(claveMarcada(w)).toBe('fa');
      await botao(w, 'Cifra:')!.trigger('click');
      expect(botao(w, 'Cifra:')!.text()).toContain('sim');
    }
  });

  it('setItem que lança (cota cheia) não quebra a troca de opções na tela', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError');
    });
    const w = montar(ChordsView);
    await w.get('input[value="do"]').setValue();
    await botao(w, 'Modo:')!.trigger('click');
    await w.get('[aria-label="Som"]').trigger('click');
    expect(claveMarcada(w)).toBe('do');
    expect(botao(w, 'Modo:')!.text()).toContain('Intervalo');
    expect(w.get('[aria-label="Som"]').attributes('aria-pressed')).toBe('true');
  });

  it.each([['-1'], ['1.5'], ['"2"'], ['6'], ['true'], ['NaN'], ['[]']])(
    'filtro de intervalo salvo inválido (%s) volta para Aleatório',
    raw => {
      localStorage.setItem(`${PREFERENCE_PREFIX}nota:intervalo`, raw);
      expect(useChords().intervalFilterLabel.value).toBe('Aleatório');
    },
  );

  it('filtro de intervalo 0 (2ª) e 5 (7ª) são aceitos (limites)', () => {
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:intervalo`, '0');
    expect(useChords().intervalFilterLabel.value).toBe('2ª');
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:intervalo`, '5');
    expect(useChords().intervalFilterLabel.value).toBe('7ª');
  });

  it('"mostrar resposta" salvo à mão no storage é ignorado', () => {
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:resposta`, 'true');
    localStorage.setItem(`${PREFERENCE_PREFIX}nota:mostrarResposta`, 'true');
    const w = montar(ChordsView);
    expect(w.get('[aria-label="Mostrar resposta"]').attributes('aria-pressed')).toBe('false');
  });
});
