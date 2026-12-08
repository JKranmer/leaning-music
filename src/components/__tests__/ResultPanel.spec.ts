import { describe, it, expect, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import ResultPanel from '../ResultPanel.vue';

let wrapper: VueWrapper | null = null;
afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
});

const record = (success: number, total: number, timeMs: number) => ({
  success,
  total,
  timeMs,
  date: '2026-12-07T12:00:00.000Z',
});

describe('ResultPanel', () => {
  it('mostra tempo, acertos, erros e aproveitamento', () => {
    wrapper = mount(ResultPanel, {
      props: { timeMs: 42_350, success: 15, error: 4 },
    });
    expect(wrapper.get('[data-stat="tempo"]').text()).toBe('00:42:35');
    expect(wrapper.get('[data-stat="acertos"]').text()).toBe('15 / 19');
    expect(wrapper.get('[data-stat="erros"]').text()).toBe('4');
    expect(wrapper.get('[data-stat="aproveitamento"]').text()).toBe('79%');
  });

  it('mostra o selo de novo recorde e o recorde anterior', () => {
    wrapper = mount(ResultPanel, {
      props: {
        timeMs: 30_000,
        success: 19,
        error: 0,
        isNewRecord: true,
        previous: record(18, 19, 25_000),
        best: record(19, 19, 30_000),
      },
    });
    expect(wrapper.find('[data-new-record]').text()).toContain('Novo recorde!');
    expect(wrapper.get('[data-best]').text()).toBe(
      'Recorde anterior: 95% em 00:25:00',
    );
  });

  it('sem recorde novo mostra o recorde em vigor e não mostra o selo', () => {
    wrapper = mount(ResultPanel, {
      props: {
        timeMs: 50_000,
        success: 10,
        error: 9,
        isNewRecord: false,
        previous: record(19, 19, 30_000),
        best: record(19, 19, 30_000),
      },
    });
    expect(wrapper.find('[data-new-record]').exists()).toBe(false);
    expect(wrapper.get('[data-best]').text()).toBe(
      'Seu recorde: 100% em 00:30:00',
    );
  });

  it('primeira rodada informa que é o primeiro recorde', () => {
    wrapper = mount(ResultPanel, {
      props: { timeMs: 1, success: 1, error: 0, isNewRecord: true },
    });
    expect(wrapper.get('[data-best]').text()).toContain('Primeiro recorde');
  });

  it('sem posição (acordes), agrupa as notas erradas, da mais errada para a menos', () => {
    wrapper = mount(ResultPanel, {
      props: {
        timeMs: 1,
        success: 15,
        error: 4,
        mistakes: [{ name: 'Fá' }, { name: 'Dó' }, { name: 'Fá' }, { name: 'Fá' }],
      },
    });
    const items = wrapper.findAll('[data-mistakes] li').map(li =>
      li.text().replace(/\s+/g, ' '),
    );
    expect(items).toEqual(['Fá (3 erros)', 'Dó (1 erro)']);
  });

  it('sem erros mostra mensagem em vez da lista', () => {
    wrapper = mount(ResultPanel, {
      props: { timeMs: 1, success: 19, error: 0 },
    });
    expect(wrapper.find('[data-mistakes]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Nenhum erro nesta rodada.');
  });

  it('leva o foco para o título ao aparecer', () => {
    wrapper = mount(ResultPanel, {
      props: { timeMs: 1, success: 1, error: 0 },
      attachTo: document.body,
    });
    expect(document.activeElement?.id).toBe('result-title');
  });

  it('emite play-again no botão Jogar novamente', async () => {
    wrapper = mount(ResultPanel, {
      props: { timeMs: 1, success: 1, error: 0 },
    });
    const btn = wrapper.get('[data-play-again]');
    expect(btn.text()).toBe('Jogar novamente');
    await btn.trigger('click');
    expect(wrapper.emitted('play-again')).toHaveLength(1);
  });

  it('com aviso de recorde não registrado, mostra o aviso e esconde o selo', () => {
    wrapper = mount(ResultPanel, {
      props: {
        timeMs: 1,
        success: 19,
        error: 0,
        isNewRecord: true,
        recordNotice: 'Recorde não registrado: resposta visível.',
      },
    });
    expect(wrapper.find('[data-new-record]').exists()).toBe(false);
    expect(wrapper.get('[data-record-notice]').text()).toBe(
      'Recorde não registrado: resposta visível.',
    );
    expect(wrapper.get('[data-best]').text()).not.toContain('recorde');
  });

  describe('U2: onde estava cada erro e "Treinar estas notas"', () => {
    const itens = (w: VueWrapper) =>
      w.findAll('[data-mistakes] li').map(li => li.text().replace(/\s+/g, ' '));

    it('com posição, mostra a nota e onde ela estava, da mais grave para a mais aguda', () => {
      wrapper = mount(ResultPanel, {
        props: {
          timeMs: 1,
          success: 16,
          error: 3,
          mistakes: [
            { name: 'Fá', position: 12 },
            { name: 'Dó', position: 109 },
            { name: 'Sol', position: -23 },
          ],
        },
      });
      expect(itens(wrapper)).toEqual([
        'Dó · 1ª linha suplementar inferior',
        'Fá · 4ª linha',
        'Sol · acima da 5ª linha',
      ]);
    });

    it('mesma nota em posições diferentes aparece separada; repetida mostra a contagem', () => {
      wrapper = mount(ResultPanel, {
        props: {
          timeMs: 1,
          success: 16,
          error: 3,
          mistakes: [
            { name: 'Dó', position: 25 },
            { name: 'Dó', position: 109 },
            { name: 'Dó', position: 109 },
          ],
        },
      });
      expect(itens(wrapper)).toEqual([
        'Dó · 1ª linha suplementar inferior (2 erros)',
        'Dó · 3º espaço',
      ]);
    });

    it('com canReview e erros, mostra o botão com o aviso de que não conta para o recorde', async () => {
      wrapper = mount(ResultPanel, {
        props: {
          timeMs: 1,
          success: 18,
          error: 1,
          mistakes: [{ name: 'Fá', position: 12 }],
          canReview: true,
        },
      });
      const btn = wrapper.get('[data-review]');
      expect(btn.element.tagName).toBe('BUTTON');
      expect(btn.text()).toBe('Treinar estas notas');
      const hint = wrapper.get(`#${btn.attributes('aria-describedby')}`);
      expect(hint.text()).toContain('não conta para o recorde');
      await btn.trigger('click');
      expect(wrapper.emitted('review')).toHaveLength(1);
      expect(wrapper.emitted('play-again')).toBeUndefined();
    });

    it('sem canReview, ou sem erros, o botão não aparece', () => {
      wrapper = mount(ResultPanel, {
        props: {
          timeMs: 1,
          success: 18,
          error: 1,
          mistakes: [{ name: 'Fá', position: 12 }],
        },
      });
      expect(wrapper.find('[data-review]').exists()).toBe(false);
      wrapper.unmount();
      wrapper = mount(ResultPanel, {
        props: { timeMs: 1, success: 19, error: 0, canReview: true },
      });
      expect(wrapper.find('[data-review]').exists()).toBe(false);
      expect(wrapper.find('#review-hint').exists()).toBe(false);
    });
  });
});
