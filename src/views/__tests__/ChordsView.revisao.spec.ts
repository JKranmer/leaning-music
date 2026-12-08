import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import { ClaveLabel, notas } from '../../common/AllPositionNotas.js';
import { STORAGE_PREFIX } from '../../hooks/useBestScore.js';
import { REVEAL_DURATION } from '../../hooks/useAnswerReveal.js';
import ChordsView from '../ChordsView.vue';

// U2: "Treinar as que errei" na tela de notas (ChordsView + GameContainer).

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

const placar = (w: VueWrapper) => w.get('ul').text().replace(/\s+/g, ' ');
const painel = (w: VueWrapper) => w.find('section[aria-labelledby="result-title"]');
const recordeSalvo = (clave: Clave = 'sol') =>
  localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:${clave}`);

const iniciar = async (w: VueWrapper) => {
  await botao(w, 'Iniciar')!.trigger('click');
  await flushPromises();
};

/**
 * Responde até o fim da rodada, errando só nas posições de `errarEm`.
 * Devolve as posições mostradas, na ordem.
 */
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

const ERROS_SOL = [12, 109, -60]; // Ré, Dó (grave) e Dó (agudo) na clave de Sol

describe('U2: Treinar as que errei (Encontre a nota)', () => {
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

  it('rodada com erros → painel diz onde estava cada nota → revisão só com essas posições, sem gravar recorde', async () => {
    const w = montar();
    await iniciar(w);
    expect(await jogar(w, ERROS_SOL)).toHaveLength(19);

    const recorde = recordeSalvo();
    expect(recorde).not.toBeNull();
    const itens = painel(w)
      .findAll('[data-mistakes] li')
      .map(li => li.text().replace(/\s+/g, ' '));
    expect(itens).toEqual([
      'Dó · 1ª linha suplementar inferior',
      'Ré · 4ª linha',
      'Dó · 2ª linha suplementar superior',
    ]);

    await w.get('[data-review]').trigger('click');
    await flushPromises();

    // a tela deixa claro que é revisão, com o total da revisão
    expect(painel(w).exists()).toBe(false);
    expect(w.get('[data-review-banner]').text()).toContain(
      'Não conta para o recorde',
    );
    expect(placar(w)).toContain('0 / 3');
    expect(w.get('[role="status"]').text()).toBe(
      'Revisão com 3 notas. Não conta para o recorde.',
    );

    // só as posições erradas, cada uma uma vez; acerta tudo (100%)
    const vistas = await jogar(w);
    expect([...vistas].sort((a, b) => a - b)).toEqual([-60, 12, 109]);

    const fim = painel(w);
    expect(fim.get('[data-stat="acertos"]').text()).toBe('3 / 3');
    expect(fim.find('[data-new-record]').exists()).toBe(false);
    expect(fim.get('[data-record-notice]').text()).toBe(
      'Rodada de revisão: não conta para o recorde.',
    );
    expect(fim.text()).toContain('Clave de Sol · Leitura · Revisão');
    expect(fim.get('[data-best]').text()).toContain('Seu recorde: 84%');
    expect(recordeSalvo()).toBe(recorde);
    // sem erros na revisão, não há o que treinar
    expect(fim.find('[data-review]').exists()).toBe(false);
  });

  it('sem recorde anterior, a revisão não grava nada', async () => {
    const w = montar();
    await w.get('[aria-label="Mostrar resposta"]').trigger('click'); // D3: rodada sem recorde
    await iniciar(w);
    await jogar(w, [0]);
    expect(recordeSalvo()).toBeNull();
    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    await jogar(w);
    expect(recordeSalvo()).toBeNull();
    expect(painel(w).text()).not.toContain('Primeiro recorde');
  });

  it('errando de novo na revisão, dá para treinar outra vez só as que errou', async () => {
    const w = montar();
    await iniciar(w);
    await jogar(w, ERROS_SOL);
    await w.get('[data-review]').trigger('click');
    await flushPromises();

    await jogar(w, [109]);
    expect(painel(w).get('[data-mistakes]').text()).toContain(
      '1ª linha suplementar inferior',
    );
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    expect(placar(w)).toContain('0 / 1');
    expect(posicaoAtual(w)).toBe(109);
    expect(w.get('[role="status"]').text()).toBe(
      'Revisão com 1 nota. Não conta para o recorde.',
    );
    await jogar(w);
    expect(painel(w).get('[data-stat="acertos"]').text()).toBe('1 / 1');
  });

  it('D16: ao treinar, o foco vai para a faixa de revisão e o Tab segue para as notas', async () => {
    const w = montar();
    await iniciar(w);
    await jogar(w, ERROS_SOL);
    (w.get('[data-review]').element as HTMLElement).focus();
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    const faixa = w.get('[data-review-banner]').element as HTMLElement;
    expect(document.activeElement).toBe(faixa);
    expect(faixa.getAttribute('tabindex')).toBe('-1');
    // a faixa vem antes dos botões de nota na ordem do documento
    const primeiraNota = w.findAll('[aria-keyshortcuts]')[0].element;
    expect(
      faixa.compareDocumentPosition(primeiraNota) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('D15: no modo intervalo, a lista de erros fica só com o nome e o número de erros', async () => {
    const w = montar();
    await botao(w, 'Modo: Leitura')!.trigger('click');
    await iniciar(w);
    for (let i = 0; i < 19 && !painel(w).exists(); i++) {
      await tecla('C');
      vi.advanceTimersByTime(150);
      await flushPromises();
    }
    const itens = painel(w).findAll('[data-mistakes] li').map(li => li.text());
    expect(itens.length).toBeGreaterThan(0);
    itens.forEach(item => {
      expect(item).not.toContain('·');
      expect(item).toMatch(/\(\d+ erros?\)/);
    });
  });

  it('sem erros, o botão não aparece', async () => {
    const w = montar();
    await iniciar(w);
    await jogar(w);
    expect(painel(w).text()).toContain('Nenhum erro nesta rodada.');
    expect(w.find('[data-review]').exists()).toBe(false);
  });

  it('Jogar novamente depois da revisão volta às 19 posições e conta recorde', async () => {
    const w = montar();
    await iniciar(w);
    await jogar(w, ERROS_SOL);
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    await jogar(w);

    await w.get('[data-play-again]').trigger('click');
    await flushPromises();
    expect(placar(w)).toContain('0 / 19');
    expect(w.find('[data-review-banner]').exists()).toBe(false);
    expect(await jogar(w)).toHaveLength(19);
    expect(painel(w).find('[data-new-record]').exists()).toBe(true);
    expect(painel(w).find('[data-record-notice]').exists()).toBe(false);
    expect(JSON.parse(recordeSalvo()!)).toMatchObject({ success: 19, total: 19 });
  });

  it('cancelar a revisão e iniciar de novo começa uma rodada normal', async () => {
    const w = montar();
    await iniciar(w);
    await jogar(w, ERROS_SOL);
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    await botao(w, 'Cancelar')!.trigger('click');
    await flushPromises();
    expect(w.find('[data-review-banner]').exists()).toBe(false);
    await iniciar(w);
    expect(placar(w)).toContain('0 / 19');
    expect(w.find('[data-review-banner]').exists()).toBe(false);
  });

  it('modo intervalo: o botão não aparece, mesmo com erros', async () => {
    const w = montar();
    await botao(w, 'Modo: Leitura')!.trigger('click');
    await iniciar(w);
    // responde sempre "C": erra várias
    for (let i = 0; i < 19; i++) {
      await tecla('C');
      vi.advanceTimersByTime(150);
      await flushPromises();
    }
    expect(Number(painel(w).get('[data-stat="erros"]').text())).toBeGreaterThan(0);
    expect(w.find('[data-review]').exists()).toBe(false);
  });

  it('trocar de modo ou de clave depois da rodada esconde o botão', async () => {
    const w = montar();
    await iniciar(w);
    await jogar(w, ERROS_SOL);
    expect(w.find('[data-review]').exists()).toBe(true);

    await botao(w, 'Modo: Leitura')!.trigger('click');
    expect(w.find('[data-review]').exists()).toBe(false);
    await botao(w, 'Modo: Intervalo')!.trigger('click');
    expect(w.find('[data-review]').exists()).toBe(true);

    await w.get('input[value="fa"]').setValue();
    expect(w.find('[data-review]').exists()).toBe(false);
    await w.get('input[value="sol"]').setValue();
    expect(w.find('[data-review]').exists()).toBe(true);
  });

  it('na clave de Fá, a revisão usa as posições e os nomes da clave', async () => {
    const w = montar();
    await w.get('input[value="fa"]').setValue();
    await iniciar(w);
    await jogar(w, [86], 'fa');
    expect(painel(w).get('[data-mistakes]').text()).toBe('Sol · 1ª linha');
    await w.get('[data-review]').trigger('click');
    await flushPromises();
    expect(posicaoAtual(w)).toBe(86);
    await jogar(w, [], 'fa');
    expect(painel(w).get('[data-stat="acertos"]').text()).toBe('1 / 1');
    expect(recordeSalvo('fa')).not.toBeNull();
    expect(JSON.parse(recordeSalvo('fa')!)).toMatchObject({ success: 18, total: 19 });
  });
});
