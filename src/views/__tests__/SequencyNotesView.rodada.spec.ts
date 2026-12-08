import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import { ClaveLabel, notas } from '../../common/AllPositionNotas.js';
import { STORAGE_PREFIX } from '../../hooks/useBestScore.js';
import { REVEAL_DURATION } from '../../hooks/useAnswerReveal.js';
import SequencyNotesView from '../SequencyNotesView.vue';

type Clave = 'sol' | 'fa' | 'do' | 'do-line-3';
const CLAVES: Clave[] = ['sol', 'fa', 'do', 'do-line-3'];

let wrapper: VueWrapper | null = null;

const montar = () => {
  wrapper = mount(SequencyNotesView, {
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
  return wrapper;
};

const botao = (w: VueWrapper, inicio: string) =>
  w.findAll('button').find(b => b.text().trim().startsWith(inicio));

/** Depois de um erro o acorde fica na pauta por REVEAL_DURATION (D5). */
const esperarRevelacao = async () => {
  vi.advanceTimersByTime(REVEAL_DURATION);
  await flushPromises();
};

const teclaSemEsperar = async (key: string) => {
  document.body.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
  await flushPromises();
};

const tecla = async (key: string) => {
  await teclaSemEsperar(key);
  await esperarRevelacao();
};

/** Posições (top em px) das 3 notas do acorde na pauta, lidas do DOM. */
const posicoesDoAcorde = (w: VueWrapper): number[] =>
  w
    .findAll('.chord-note')
    .map(n => Number.parseInt((n.element as HTMLElement).style.top, 10));

const indiceDaNota = (clave: Clave, posicao: number): number =>
  notas.findIndex(n =>
    (n[ClaveLabel[clave] as keyof (typeof notas)[0]] as number[]).includes(posicao),
  );

/** Tônica da tríade: a nota i tal que as outras são i+2 e i+4 (mod 7). */
const tonicaDe = (clave: Clave, posicoes: number[]): number => {
  const idx = posicoes.map(p => indiceDaNota(clave, p));
  const tonica = idx.find(
    i => idx.includes((i + 2) % 7) && idx.includes((i + 4) % 7),
  );
  if (tonica === undefined) {
    throw new Error(`acorde inválido na clave ${clave}: ${posicoes.join(',')}`);
  }
  return tonica;
};

const totalDoPlacar = (w: VueWrapper): number => {
  const m = w.get('ul').text().match(/(\d+)\s*\/\s*(\d+)/);
  return Number(m![2]);
};

const iniciar = async (w: VueWrapper) => {
  await botao(w, 'Iniciar')!.trigger('click');
  await flushPromises();
};

/** Joga a rodada inteira acertando e devolve os acordes vistos. */
const jogarAcertando = async (w: VueWrapper, clave: Clave) => {
  const vistos: number[][] = [];
  const total = totalDoPlacar(w);
  for (let i = 0; i < total; i++) {
    const pos = posicoesDoAcorde(w);
    expect(pos).toHaveLength(3);
    vistos.push(pos);
    await tecla(notas[tonicaDe(clave, pos)].cifra);
  }
  return { vistos, total };
};

describe('Encontre o acorde: rodada completa (SequencyNotesView + GameContainer)', () => {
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
  });

  // contagens esperadas por estado no nível fácil (comentário da view)
  const ESPERADO_FACIL: Record<string, number> = {
    Fundamental: 7,
    'Inversão': 14,
    Todos: 21,
  };

  describe.each(CLAVES)('clave %s', clave => {
    it.each(['Todos', 'Fundamental', 'Inversão'])(
      'fácil / %s: total certo, acordes válidos sem repetir, painel e recorde',
      async estado => {
        const w = montar();
        await w.get(`input[value="${clave}"]`).setValue();
        while (!botao(w, 'Estado')!.text().includes(estado)) {
          await botao(w, 'Estado')!.trigger('click');
        }
        await iniciar(w);

        const { vistos, total } = await jogarAcertando(w, clave);
        expect(total).toBe(ESPERADO_FACIL[estado]);
        const chaves = vistos.map(v => v.join(','));
        expect(new Set(chaves).size).toBe(chaves.length);

        vistos.forEach(pos => {
          const tonicaPos = pos[0];
          const fundamental = pos.every(p => p <= tonicaPos);
          if (estado === 'Fundamental') expect(fundamental).toBe(true);
          if (estado === 'Inversão') expect(fundamental).toBe(false);
        });

        const painel = w.get('section[aria-labelledby="result-title"]');
        expect(painel.get('[data-stat="acertos"]').text()).toBe(`${total} / ${total}`);
        const chaveRecorde = `${STORAGE_PREFIX}acorde:easy:${
          { Todos: 'all', Fundamental: 'fundamental', 'Inversão': 'inversion' }[estado]
        }:${clave}`;
        expect(JSON.parse(localStorage.getItem(chaveRecorde)!)).toMatchObject({
          success: total,
          total,
        });
      },
    );

    it('médio / Todos: rodada termina no total do placar com 100%', async () => {
      const w = montar();
      await w.get(`input[value="${clave}"]`).setValue();
      await botao(w, 'Dificuldade')!.trigger('click');
      expect(botao(w, 'Dificuldade')!.text()).toContain('Médio');
      await iniciar(w);
      const { total } = await jogarAcertando(w, clave);
      expect(total).toBeGreaterThan(21);
      expect(w.get('[data-stat="aproveitamento"]').text()).toBe('100%');
    });
  });

  it('Q1: o teclado não responde antes de iniciar nem depois do fim', async () => {
    const w = montar();
    await tecla('C');
    expect(w.get('ul').text()).toMatch(/^0\s*\/\s*21/);

    await iniciar(w);
    await jogarAcertando(w, 'sol');
    const acertos = w.get('[data-stat="acertos"]').text();
    await tecla('C');
    expect(w.get('[data-stat="acertos"]').text()).toBe(acertos);
  });

  it('erro revela a tônica e entra em "Para revisar"', async () => {
    const w = montar();
    await iniciar(w);
    const tonica = tonicaDe('sol', posicoesDoAcorde(w));
    await teclaSemEsperar(notas[(tonica + 1) % 7].cifra);
    expect(w.text()).toContain(`Era ${notas[tonica].name}`);
    expect(w.get('[role="status"]').text()).toBe(`Errou, era ${notas[tonica].name}`);
    await esperarRevelacao();
    const total = totalDoPlacar(w);
    for (let i = 1; i < total; i++) {
      await tecla(notas[tonicaDe('sol', posicoesDoAcorde(w))].cifra);
    }
    expect(w.get('[data-stat="erros"]').text()).toBe('1');
    expect(w.get('[data-mistakes]').text()).toContain(notas[tonica].name);
    // U2: nos acordes a lista continua só com o nome (e a contagem) e não há
    // "Treinar estas notas"
    expect(w.get('[data-mistakes]').text().replace(/\s+/g, ' ')).toBe(
      `${notas[tonica].name} (1 erro)`,
    );
    expect(w.find('[data-review]').exists()).toBe(false);
  });

  // D2 (corrigido): antes de iniciar, as notas do acorde estão ocultas
  // (v-show), mas a classe de linha suplementar era aplicada mesmo assim.
  it('antes de iniciar a pauta não tem linha suplementar', async () => {
    // força o primeiro acorde a ser o de posição mais aguda/grave possível
    for (let tentativa = 0; tentativa < 30; tentativa++) {
      const w = montar();
      await flushPromises();
      const staff = w.get('.h-\\[100px\\]');
      const classes = staff.classes();
      wrapper!.unmount();
      wrapper = null;
      expect(classes).not.toContain('out');
    }
  });

  it('D5: depois de um erro o acorde fica na pauta durante a revelação', async () => {
    const w = montar();
    await iniciar(w);
    const pos = posicoesDoAcorde(w);
    const tonica = tonicaDe('sol', pos);
    await w.findAll('[aria-keyshortcuts]')[(tonica + 1) % 7].trigger('click');
    await flushPromises();
    expect(posicoesDoAcorde(w)).toEqual(pos);
    // clique durante a revelação é ignorado
    await w.findAll('[aria-keyshortcuts]')[tonica].trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Erros: 1');
    expect(w.text()).toContain('Acertos: 0');
    await esperarRevelacao();
    expect(w.text()).not.toContain('Era ');
    expect(w.get('ul').text()).toMatch(/^1\s*\/\s*21/);
  });

  it('D12: durante a revelação os botões ficam com aria-disabled e voltam depois', async () => {
    const w = montar();
    await iniciar(w);
    const tonica = tonicaDe('sol', posicoesDoAcorde(w));
    const botoes = () => w.findAll('[aria-keyshortcuts]');
    await botoes()[(tonica + 1) % 7].trigger('click');
    await flushPromises();
    botoes().forEach(b => expect(b.attributes('aria-disabled')).toBe('true'));
    expect(w.find('[data-holding="true"]').exists()).toBe(true);
    await esperarRevelacao();
    botoes().forEach(b => expect(b.attributes('aria-disabled')).toBeUndefined());
    expect(w.find('[data-holding]').exists()).toBe(false);
  });

  describe('D13: o cronômetro para durante a revelação', () => {
    let agora = 0;
    beforeEach(() => {
      agora = 10_000;
      vi.spyOn(performance, 'now').mockImplementation(() => agora);
    });
    afterEach(() => {
      vi.restoreAllMocks();
    });
    const passar = async (ms: number) => {
      agora += ms;
      vi.advanceTimersByTime(ms);
      await flushPromises();
    };
    const tempo = (w: VueWrapper) => w.get('[role="timer"]').text();
    const responder = async (w: VueWrapper, certo: boolean) => {
      const tonica = tonicaDe('sol', posicoesDoAcorde(w));
      await w
        .findAll('[aria-keyshortcuts]')
        [certo ? tonica : (tonica + 1) % 7].trigger('click');
      await flushPromises();
    };

    it('não avança na revelação e volta de onde parou', async () => {
      const w = montar();
      await iniciar(w);
      await passar(1_000);
      await responder(w, false);
      await passar(REVEAL_DURATION - 50);
      expect(tempo(w)).toBe('00:01:00');
      await passar(50);
      await passar(250);
      expect(tempo(w)).toBe('00:01:25');
      await responder(w, true);
      expect(w.text()).toContain('Acertos: 1');
    });

    it('com 3 erros (um no último acorde) o tempo final não soma 3 × 700 ms', async () => {
      const w = montar();
      await iniciar(w);
      const total = totalDoPlacar(w);
      const erros = new Set([0, 1, total - 1]);
      for (let i = 0; i < total; i++) {
        await passar(100);
        await responder(w, !erros.has(i));
        if (erros.has(i)) await passar(REVEAL_DURATION);
      }
      const painel = w.get('section[aria-labelledby="result-title"]');
      expect(painel.get('[data-stat="erros"]').text()).toBe('3');
      const esperado = `00:0${Math.floor(total / 10)}:${(total % 10) * 10}`;
      expect(painel.get('[data-stat="tempo"]').text()).toBe(esperado);
    });

    it('cancelar na revelação deixa o tempo parado', async () => {
      const w = montar();
      await iniciar(w);
      await passar(1_000);
      await responder(w, false);
      await botao(w, 'Cancelar')!.trigger('click');
      await flushPromises();
      await passar(3_000);
      expect(tempo(w)).toBe('00:01:00');
    });
  });

  it('C3: respostas seguidas contam sem esperar timer e não deixam timer pendente', async () => {
    const w = montar();
    await iniciar(w);
    const timersAntes = vi.getTimerCount();
    for (let i = 0; i < 3; i++) {
      document.body.dispatchEvent(
        new KeyboardEvent('keyup', { key: notas[tonicaDe('sol', posicoesDoAcorde(w))].cifra, bubbles: true }),
      );
      await flushPromises();
    }
    expect(w.text()).toContain('Acertos: 3');
    // só o timer do flash do useFeedback, que é reaproveitado a cada resposta
    expect(vi.getTimerCount()).toBe(timersAntes + 1);
  });

  it('D10: a rodada não escreve no console (nada revela a resposta)', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const w = montar();
      await iniciar(w);
      await jogarAcertando(w, 'sol');
      expect(log).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });

  // Revalidação do Theo (D5): erro no último acorde.
  it('D5: erro no último acorde segura o acorde e depois abre o painel', async () => {
    const w = montar();
    await iniciar(w);
    const total = totalDoPlacar(w);
    for (let i = 0; i < total - 1; i++) {
      await tecla(notas[tonicaDe('sol', posicoesDoAcorde(w))].cifra);
    }
    const ultimo = posicoesDoAcorde(w);
    const tonica = tonicaDe('sol', ultimo);
    await teclaSemEsperar(notas[(tonica + 1) % 7].cifra);
    expect(w.find('section[aria-labelledby="result-title"]').exists()).toBe(false);
    expect(posicoesDoAcorde(w)).toEqual(ultimo);
    await teclaSemEsperar(notas[tonica].cifra); // ignorada
    await esperarRevelacao();
    const painel = w.get('section[aria-labelledby="result-title"]');
    expect(painel.get('[data-stat="acertos"]').text()).toBe(`${total - 1} / ${total}`);
    expect(painel.get('[data-stat="erros"]').text()).toBe('1');
  });
});
