import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import { ClaveLabel, notas } from '../../common/AllPositionNotas.js';
import { STORAGE_PREFIX } from '../../hooks/useBestScore.js';
import { REVEAL_DURATION } from '../../hooks/useAnswerReveal.js';
import { describeStaffPosition } from '../../common/staffPositions.js';
import ChordsView from '../ChordsView.vue';

// Theo (U2): casos de borda da revisão que a spec da Lia não cobre.

type Clave = 'sol' | 'fa' | 'do' | 'do-line-3';

let wrapper: VueWrapper | null = null;

const montar = () => {
  wrapper = mount(ChordsView, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
  return wrapper;
};

const botao = (w: VueWrapper, texto: string) =>
  w.findAll('button').find(b => b.text().trim() === texto);

const tecla = async (key: string) => {
  document.body.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
  await flushPromises();
  vi.advanceTimersByTime(REVEAL_DURATION);
  await flushPromises();
};

const posicaoAtual = (w: VueWrapper): number => {
  const el = w.get('.rounded-full.bg-slate-50').element as HTMLElement;
  return Number.parseInt(el.style.top, 10);
};

const indiceDaNota = (clave: Clave, posicao: number): number =>
  notas.findIndex(n =>
    (n[ClaveLabel[clave] as keyof (typeof notas)[0]] as number[]).includes(posicao),
  );

const painel = (w: VueWrapper) => w.find('section[aria-labelledby="result-title"]');
const chave = (clave: Clave = 'sol') => `${STORAGE_PREFIX}nota:leitura:${clave}`;

const jogar = async (
  w: VueWrapper,
  errarEm: readonly number[] = [],
  clave: Clave = 'sol',
): Promise<number[]> => {
  const vistas: number[] = [];
  while (!painel(w).exists() && vistas.length < 30) {
    const pos = posicaoAtual(w);
    vistas.push(pos);
    const certa = indiceDaNota(clave, pos);
    await tecla(notas[errarEm.includes(pos) ? (certa + 1) % 7 : certa].cifra);
  }
  return vistas;
};

describe('Theo U2: bordas da revisão', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
    });
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('revisão perfeita não substitui um recorde anterior pior (1/19, tempo enorme)', async () => {
    const pior = JSON.stringify({ success: 1, error: 18, total: 19, timeMs: 9_999_000, date: '2026-01-01T00:00:00.000Z' });
    localStorage.setItem(chave(), pior);
    const w = montar();
    await botao(w, 'Iniciar')!.trigger('click');
    await flushPromises();
    // rodada normal ruim: erra quase tudo, mas melhor que 1/19 -> grava
    await jogar(w, [12, 109]);
    const depoisNormal = localStorage.getItem(chave());
    expect(JSON.parse(depoisNormal!)).toMatchObject({ success: 17 });
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    await jogar(w);
    expect(painel(w).get('[data-stat="acertos"]').text()).toBe('2 / 2');
    expect(painel(w).find('[data-new-record]').exists()).toBe(false);
    expect(localStorage.getItem(chave())).toBe(depoisNormal);
  });

  it('revisão iniciada com "mostrar resposta" ligado continua sem recorde e com o aviso de revisão', async () => {
    const w = montar();
    await botao(w, 'Iniciar')!.trigger('click');
    await flushPromises();
    await jogar(w, [86]);
    const rec = localStorage.getItem(chave());
    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    await jogar(w);
    expect(localStorage.getItem(chave())).toBe(rec);
    expect(painel(w).get('[data-record-notice]').text()).toContain('revisão');
  });

  it('modo intervalo: a lista de erros não atribui ao nome da resposta a posição de outra nota', async () => {
    const w = montar();
    await botao(w, 'Modo: Leitura')!.trigger('click');
    await botao(w, 'Iniciar')!.trigger('click');
    await flushPromises();
    for (let i = 0; i < 19 && !painel(w).exists(); i++) {
      await tecla('C');
      vi.advanceTimersByTime(150);
      await flushPromises();
    }
    const itens = painel(w)
      .findAll('[data-mistakes] li')
      .map(li => li.text().replace(/\s+/g, ' '));
    expect(itens.length).toBeGreaterThan(0);
    // Para cada item "Nome · posição", o nome tem de ser a nota que está naquela
    // posição na clave de Sol (senão o painel ensina errado).
    for (const item of itens) {
      const m = item.match(/^(\S+) · (.+?)(?: \(\d+ erros?\))?$/);
      if (!m) continue;
      const [, nome, onde] = m;
      const pos = [146, 134, 122, 109, 98, 86, 74, 61, 49, 37, 25, 12, 0, -12, -23, -35, -47, -60, -72].find(
        p => describeStaffPosition(p) === onde,
      )!;
      expect(`${notas[indiceDaNota('sol', pos)].name} · ${onde}`).toBe(`${nome} · ${onde}`);
    }
  });

  it('voltar de Intervalo para Leitura sem jogar mantém a revisão na mesma clave', async () => {
    const w = montar();
    await botao(w, 'Iniciar')!.trigger('click');
    await flushPromises();
    await jogar(w, [37]);
    await botao(w, 'Modo: Leitura')!.trigger('click');
    await botao(w, 'Modo: Intervalo')!.trigger('click');
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    expect(posicaoAtual(w)).toBe(37);
    expect(w.text()).not.toContain('Intervalo:');
  });
});
