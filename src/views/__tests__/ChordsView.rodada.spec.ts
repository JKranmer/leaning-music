import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import {
  allPositionNotas,
  ClaveLabel,
  notas,
} from '../../common/AllPositionNotas.js';
import { STORAGE_PREFIX } from '../../hooks/useBestScore.js';
import { REVEAL_DURATION } from '../../hooks/useAnswerReveal.js';
import ChordsView from '../ChordsView.vue';
import { playedNotes as playNote } from '../../test/stubs/tone.js';

type Clave = 'sol' | 'fa' | 'do' | 'do-line-3';
const CLAVES: Clave[] = ['sol', 'fa', 'do', 'do-line-3'];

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

/**
 * Depois de um erro a nota errada fica na pauta por REVEAL_DURATION (D5) e
 * respostas são ignoradas; com relógio simulado, deixa esse tempo passar.
 */
const esperarRevelacao = async () => {
  vi.advanceTimersByTime(REVEAL_DURATION);
  await flushPromises();
};

const tecla = async (key: string) => {
  document.body.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
  await flushPromises();
  await esperarRevelacao();
};

/** Posição (top em px) da nota mostrada na pauta, lida do DOM. */
const posicaoAtual = (w: VueWrapper): number => {
  const el = w.get('.rounded-full.bg-slate-50').element as HTMLElement;
  return Number.parseInt(el.style.top, 10);
};

/** Índice em `notas` da nota que ocupa a posição na clave. */
const indiceDaNota = (clave: Clave, posicao: number): number =>
  notas.findIndex(n =>
    (n[ClaveLabel[clave] as keyof (typeof notas)[0]] as number[]).includes(posicao),
  );

const placar = (w: VueWrapper) => w.get('ul').text().replace(/\s+/g, ' ');

const iniciar = async (w: VueWrapper) => {
  await botao(w, 'Iniciar')!.trigger('click');
  await flushPromises();
};

describe('Encontre a nota: rodada completa (ChordsView + GameContainer)', () => {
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

  it.each(CLAVES)(
    'clave %s: 19 notas sem repetir, placar, painel e recorde salvo',
    async clave => {
      const w = montar();
      await w.get(`input[value="${clave}"]`).setValue();
      await iniciar(w);

      const vistas: number[] = [];
      for (let i = 0; i < 19; i++) {
        expect(placar(w)).toContain(`${i} / 19`);
        const pos = posicaoAtual(w);
        vistas.push(pos);
        await tecla(notas[indiceDaNota(clave, pos)].cifra);
      }

      expect([...vistas].sort((a, b) => a - b)).toEqual(allPositionNotas);
      const painel = w.get('section[aria-labelledby="result-title"]');
      expect(painel.get('[data-stat="acertos"]').text()).toBe('19 / 19');
      expect(painel.get('[data-stat="erros"]').text()).toBe('0');
      expect(painel.get('[data-stat="aproveitamento"]').text()).toBe('100%');
      expect(painel.find('[data-new-record]').exists()).toBe(true);

      const salvo = JSON.parse(
        localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:${clave}`)!,
      );
      expect(salvo).toMatchObject({ success: 19, total: 19 });
    },
  );

  it('Q1: o teclado não responde antes de iniciar, depois de cancelar nem no fim', async () => {
    const w = montar();
    await tecla('C');
    await tecla('G');
    expect(placar(w)).toContain('0 / 19');
    expect(w.text()).toContain('Acertos: 0');
    expect(w.text()).toContain('Erros: 0');

    await iniciar(w);
    await tecla('C');
    expect(placar(w)).toContain('1 / 19');

    await botao(w, 'Cancelar')!.trigger('click');
    await tecla('D');
    await tecla('E');
    expect(placar(w)).toContain('1 / 19');

    // joga uma rodada inteira e tenta responder depois do fim
    await iniciar(w);
    for (let i = 0; i < 19; i++) await tecla('C');
    const antes = localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`);
    const acertos = w.get('[data-stat="acertos"]').text();
    await tecla('C');
    await tecla('A');
    expect(w.get('[data-stat="acertos"]').text()).toBe(acertos);
    expect(localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`)).toBe(antes);
  });

  it('Q1: tecla fora de C–B e minúscula são tratadas corretamente', async () => {
    const w = montar();
    await iniciar(w);
    await tecla('H');
    await tecla('1');
    await tecla('Enter');
    expect(placar(w)).toContain('0 / 19');
    await tecla('c');
    expect(placar(w)).toContain('1 / 19');
  });

  it('Q2: a clave fica travada durante a rodada e libera no fim', async () => {
    const w = montar();
    await w.get('input[value="fa"]').setValue();
    await iniciar(w);
    w.findAll('input[type="radio"]').forEach(r =>
      expect((r.element as HTMLInputElement).disabled).toBe(true),
    );
    w.findAll('[role="group"] button').forEach(b =>
      expect((b.element as HTMLButtonElement).disabled).toBe(true),
    );
    for (let i = 0; i < 19; i++) await tecla('C');
    w.findAll('input[type="radio"]').forEach(r =>
      expect((r.element as HTMLInputElement).disabled).toBe(false),
    );
    expect(w.get('section[aria-labelledby="result-title"]').text()).toContain(
      'Clave de Fá · Leitura',
    );
  });

  it('erro revela a nota certa, conta o erro e lista a nota para revisar', async () => {
    const w = montar();
    await iniciar(w);
    const certa = indiceDaNota('sol', posicaoAtual(w));
    const errada = (certa + 1) % 7;
    await w.findAll('[aria-keyshortcuts]')[errada].trigger('click');
    await flushPromises();

    expect(w.text()).toContain(`Era ${notas[certa].name}`);
    expect(
      w.findAll('[aria-keyshortcuts]')[certa].attributes('data-revealed'),
    ).toBe('true');
    expect(w.text()).toContain('Erros: 1');
    expect(w.get('[role="status"]').text()).toBe(`Errou, era ${notas[certa].name}`);

    await esperarRevelacao();
    for (let i = 1; i < 19; i++) {
      await tecla(notas[indiceDaNota('sol', posicaoAtual(w))].cifra);
    }
    const painel = w.get('section[aria-labelledby="result-title"]');
    expect(painel.get('[data-stat="acertos"]').text()).toBe('18 / 19');
    expect(painel.get('[data-mistakes]').text()).toContain(notas[certa].name);
  });

  it('rodada pior não substitui o recorde; Jogar novamente zera o placar', async () => {
    const w = montar();
    await iniciar(w);
    for (let i = 0; i < 19; i++) {
      await tecla(notas[indiceDaNota('sol', posicaoAtual(w))].cifra);
    }
    const recorde = localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`);

    await w.get('[data-play-again]').trigger('click');
    await flushPromises();
    expect(placar(w)).toContain('0 / 19');
    expect(w.text()).toContain('Acertos: 0');

    // segunda rodada com um erro
    const certa = indiceDaNota('sol', posicaoAtual(w));
    await tecla(notas[(certa + 1) % 7].cifra);
    for (let i = 1; i < 19; i++) {
      await tecla(notas[indiceDaNota('sol', posicaoAtual(w))].cifra);
    }
    const painel = w.get('section[aria-labelledby="result-title"]');
    expect(painel.find('[data-new-record]').exists()).toBe(false);
    expect(painel.get('[data-best]').text()).toContain('Seu recorde: 100%');
    expect(localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`)).toBe(recorde);
  });

  it('modo intervalo: a resposta certa é a nota N graus acima e o recorde tem chave própria', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    try {
      const w = montar();
      await botao(w, 'Modo: Leitura')!.trigger('click');
      await iniciar(w);
      const graus: Record<string, number> = { '2ª': 1, '3ª': 2, '4ª': 3, '5ª': 4, '6ª': 5, '7ª': 6 };
      for (let i = 0; i < 19; i++) {
        const intervalo = w.get('strong.text-teal-300').text();
        const alvo = (indiceDaNota('sol', posicaoAtual(w)) + graus[intervalo]) % 7;
        await tecla(notas[alvo].cifra);
        vi.advanceTimersByTime(150); // a view sorteia o próximo intervalo após 100 ms
        await flushPromises();
      }
      expect(w.get('[data-stat="acertos"]').text()).toBe('19 / 19');
      expect(
        localStorage.getItem(`${STORAGE_PREFIX}nota:intervalo-Aleatório:sol`),
      ).not.toBeNull();
      expect(localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('com som ligado, toca a nota mostrada na clave escolhida', async () => {
    const w = montar();
    await w.get('input[value="fa"]').setValue();
    await w.get('[aria-label="Som"]').trigger('click');
    await iniciar(w);
    const pos = posicaoAtual(w);
    expect(playNote).toHaveBeenLastCalledWith(
      (await import('../../common/AllPositionNotas.js')).AllLabelPositionNotasFa[pos],
    );
  });

  // D1 (corrigido): com "mostrar resposta" o placar exibia a cifra com
  // oitava (ex.: "G4") em vez do nome da nota.
  it('com mostrar resposta, o placar mostra o nome da nota, não a cifra com oitava', async () => {
    const w = montar();
    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    await iniciar(w);
    const nome = notas[indiceDaNota('sol', posicaoAtual(w))].name;
    const erros = w.findAll('li').find(li => li.text().startsWith('Erros'))!;
    expect(erros.text()).toBe(`Erros: 0 - ${nome}`);
  });

  it('D1: com mostrar resposta e cifra ligada, o placar mostra a cifra sem oitava', async () => {
    const w = montar();
    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    await botao(w, 'Cifra: não')!.trigger('click');
    await iniciar(w);
    const cifra = notas[indiceDaNota('sol', posicaoAtual(w))].cifra;
    const erros = w.findAll('li').find(li => li.text().startsWith('Erros'))!;
    expect(erros.text()).toBe(`Erros: 0 - ${cifra}`);
  });

  it('D3: com mostrar resposta ligado, a rodada não grava recorde e o painel explica', async () => {
    const w = montar();
    // primeiro um recorde legítimo
    await iniciar(w);
    for (let i = 0; i < 19; i++) await tecla('C');
    const recorde = localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`);
    expect(recorde).not.toBeNull();

    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    await w.get('[data-play-again]').trigger('click');
    await flushPromises();
    for (let i = 0; i < 19; i++) {
      await tecla(notas[indiceDaNota('sol', posicaoAtual(w))].cifra);
    }
    const painel = w.get('section[aria-labelledby="result-title"]');
    expect(painel.get('[data-stat="acertos"]').text()).toBe('19 / 19');
    expect(painel.find('[data-new-record]').exists()).toBe(false);
    expect(painel.get('[data-record-notice]').text()).toBe(
      'Recorde não registrado: resposta visível.',
    );
    expect(painel.get('[data-best]').text()).toContain('Seu recorde:');
    expect(localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`)).toBe(recorde);
  });

  it('D3: sem recorde anterior e com resposta visível, nada é salvo', async () => {
    const w = montar();
    await w.get('[aria-label="Mostrar resposta"]').trigger('click');
    await iniciar(w);
    for (let i = 0; i < 19; i++) await tecla('C');
    expect(localStorage.getItem(`${STORAGE_PREFIX}nota:leitura:sol`)).toBeNull();
    expect(w.find('[data-new-record]').exists()).toBe(false);
    expect(w.text()).not.toContain('Primeiro recorde');
  });

  it('D5: depois de um erro a nota errada fica na pauta com a resposta, e respostas são ignoradas', async () => {
    const w = montar();
    await iniciar(w);
    const pos = posicaoAtual(w);
    const certa = indiceDaNota('sol', pos);
    await w.findAll('[aria-keyshortcuts]')[(certa + 1) % 7].trigger('click');
    await flushPromises();

    // durante a revelação: mesma nota, "Era X" e botão certo destacado
    vi.advanceTimersByTime(REVEAL_DURATION - 50);
    await flushPromises();
    expect(posicaoAtual(w)).toBe(pos);
    expect(w.text()).toContain(`Era ${notas[certa].name}`);
    // resposta durante a revelação é ignorada
    document.body.dispatchEvent(
      new KeyboardEvent('keyup', { key: notas[certa].cifra, bubbles: true }),
    );
    await w.findAll('[aria-keyshortcuts]')[certa].trigger('click');
    await flushPromises();
    expect(placar(w)).toContain('1 / 19');

    // depois: próxima nota, sem revelação
    vi.advanceTimersByTime(50);
    await flushPromises();
    expect(w.text()).not.toContain('Era ');
    expect(w.find('[data-revealed="true"]').exists()).toBe(false);
    expect(placar(w)).toContain('1 / 19');
  });

  it('D12: durante a revelação os botões ficam com aria-disabled e voltam depois', async () => {
    const w = montar();
    await iniciar(w);
    const certa = indiceDaNota('sol', posicaoAtual(w));
    const botoes = () => w.findAll('[aria-keyshortcuts]');
    botoes().forEach(b => expect(b.attributes('aria-disabled')).toBeUndefined());
    await botoes()[(certa + 1) % 7].trigger('click');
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
    /** Anda o relógio de verdade (performance.now) e os timers juntos. */
    const passar = async (ms: number) => {
      agora += ms;
      vi.advanceTimersByTime(ms);
      await flushPromises();
    };
    const tempo = (w: VueWrapper) => w.get('[role="timer"]').text();
    const responder = async (w: VueWrapper, certo: boolean) => {
      const certa = indiceDaNota('sol', posicaoAtual(w));
      await w
        .findAll('[aria-keyshortcuts]')
        [certo ? certa : (certa + 1) % 7].trigger('click');
      await flushPromises();
    };

    it('não avança na revelação, volta de onde parou e aceita a resposta na hora', async () => {
      const w = montar();
      await iniciar(w);
      await passar(1_000);
      await responder(w, false);
      expect(tempo(w)).toBe('00:01:00');
      await passar(REVEAL_DURATION - 50);
      expect(tempo(w)).toBe('00:01:00');
      await passar(50); // fim da revelação: próxima nota e cronômetro de volta
      expect(placar(w)).toContain('1 / 19');
      await passar(500);
      expect(tempo(w)).toBe('00:01:50');
      // a trava acabou junto com a retomada
      await responder(w, true);
      expect(placar(w)).toContain('2 / 19');
    });

    it('com 3 erros (um na última nota) o tempo final não soma 3 × 700 ms', async () => {
      const w = montar();
      await iniciar(w);
      const erros = new Set([0, 1, 18]);
      for (let i = 0; i < 19; i++) {
        await passar(100);
        await responder(w, !erros.has(i));
        if (erros.has(i)) await passar(REVEAL_DURATION);
      }
      const painel = w.get('section[aria-labelledby="result-title"]');
      expect(painel.get('[data-stat="erros"]').text()).toBe('3');
      expect(painel.get('[data-stat="tempo"]').text()).toBe('00:01:90');
      await passar(2_000);
      expect(painel.get('[data-stat="tempo"]').text()).toBe('00:01:90');
    });

    it('cancelar na revelação deixa o tempo parado; Iniciar zera e volta a correr', async () => {
      const w = montar();
      await iniciar(w);
      await passar(1_000);
      await responder(w, false);
      await botao(w, 'Cancelar')!.trigger('click');
      await flushPromises();
      await passar(3_000);
      expect(tempo(w)).toBe('00:01:00');
      await iniciar(w);
      expect(tempo(w)).toBe('00:00:00');
      await passar(300);
      expect(tempo(w)).toBe('00:00:30');
    });

    it('acerto não para o cronômetro', async () => {
      const w = montar();
      await iniciar(w);
      await passar(400);
      await responder(w, true);
      await passar(400);
      expect(tempo(w)).toBe('00:00:80');
    });
  });

  it('C3: respostas seguidas contam sem esperar timer e não deixam timer pendente', async () => {
    const w = montar();
    await iniciar(w);
    const timersAntes = vi.getTimerCount();
    for (let i = 0; i < 3; i++) {
      document.body.dispatchEvent(
        new KeyboardEvent('keyup', { key: notas[indiceDaNota('sol', posicaoAtual(w))].cifra, bubbles: true }),
      );
      await flushPromises();
    }
    expect(w.text()).toContain('Acertos: 3');
    // só o timer do flash do useFeedback, que é reaproveitado a cada resposta
    expect(vi.getTimerCount()).toBe(timersAntes + 1);
  });

  it('D5: acerto avança na hora e não deixa revelação', async () => {
    const w = montar();
    await iniciar(w);
    const pos = posicaoAtual(w);
    document.body.dispatchEvent(
      new KeyboardEvent('keyup', {
        key: notas[indiceDaNota('sol', pos)].cifra,
        bubbles: true,
      }),
    );
    await flushPromises();
    expect(placar(w)).toContain('1 / 19');
    expect(w.text()).not.toContain('Era ');
  });

  it('D5: cancelar durante a revelação não deixa avanço pendente', async () => {
    const w = montar();
    await iniciar(w);
    const certa = indiceDaNota('sol', posicaoAtual(w));
    await tecla(notas[(certa + 1) % 7].cifra); // erro + revelação inteira
    const certa2 = indiceDaNota('sol', posicaoAtual(w));
    document.body.dispatchEvent(
      new KeyboardEvent('keyup', { key: notas[(certa2 + 1) % 7].cifra, bubbles: true }),
    );
    await flushPromises();
    await botao(w, 'Cancelar')!.trigger('click');
    await esperarRevelacao();
    expect(w.find('section[aria-labelledby="result-title"]').exists()).toBe(false);
    expect(placar(w)).toContain('2 / 19');
  });

  // Revalidação do Theo (D5): bordas da pausa depois de um erro.
  it('D5: erro na 19ª nota segura a nota e só depois abre o painel, sem resposta extra', async () => {
    const w = montar();
    await iniciar(w);
    for (let i = 0; i < 18; i++) {
      await tecla(notas[indiceDaNota('sol', posicaoAtual(w))].cifra);
    }
    const ultima = posicaoAtual(w);
    const certa = indiceDaNota('sol', ultima);
    document.body.dispatchEvent(
      new KeyboardEvent('keyup', { key: notas[(certa + 1) % 7].cifra, bubbles: true }),
    );
    await flushPromises();
    // ainda na pauta, com a resposta; tecla extra ignorada
    expect(w.find('section[aria-labelledby="result-title"]').exists()).toBe(false);
    expect(posicaoAtual(w)).toBe(ultima);
    expect(w.text()).toContain(`Era ${notas[certa].name}`);
    document.body.dispatchEvent(
      new KeyboardEvent('keyup', { key: notas[certa].cifra, bubbles: true }),
    );
    await flushPromises();
    await esperarRevelacao();
    const painel = w.get('section[aria-labelledby="result-title"]');
    expect(painel.get('[data-stat="acertos"]').text()).toBe('18 / 19');
    expect(painel.get('[data-stat="erros"]').text()).toBe('1');
    expect(painel.get('[data-mistakes]').text()).toContain(notas[certa].name);
  });

  it('D5: no modo intervalo, o intervalo e a nota não mudam durante a revelação', async () => {
    const w = montar();
    await botao(w, 'Modo: Leitura')!.trigger('click');
    await iniciar(w);
    const graus: Record<string, number> = { '2ª': 1, '3ª': 2, '4ª': 3, '5ª': 4, '6ª': 5, '7ª': 6 };
    const intervalo = w.get('strong.text-teal-300').text();
    const pos = posicaoAtual(w);
    const alvo = (indiceDaNota('sol', pos) + graus[intervalo]) % 7;
    document.body.dispatchEvent(
      new KeyboardEvent('keyup', { key: notas[(alvo + 1) % 7].cifra, bubbles: true }),
    );
    await flushPromises();
    vi.advanceTimersByTime(REVEAL_DURATION - 50); // passa dos 100 ms de limpeza da view
    await flushPromises();
    expect(w.get('strong.text-teal-300').text()).toBe(intervalo);
    expect(posicaoAtual(w)).toBe(pos);
    expect(w.text()).toContain(`Era ${notas[alvo].name}`);
    await esperarRevelacao();
    expect(placar(w)).toContain('1 / 19');
    expect(w.text()).not.toContain('Era ');
  });

  it('D5: sair da tela durante a revelação não deixa timer pendente nem avanço', async () => {
    const w = montar();
    await iniciar(w);
    const certa = indiceDaNota('sol', posicaoAtual(w));
    document.body.dispatchEvent(
      new KeyboardEvent('keyup', { key: notas[(certa + 1) % 7].cifra, bubbles: true }),
    );
    await flushPromises();
    w.unmount();
    wrapper = null;
    vi.advanceTimersByTime(200); // limpeza de 100 ms do validationResult da view
    expect(vi.getTimerCount()).toBe(0);
  });
});
