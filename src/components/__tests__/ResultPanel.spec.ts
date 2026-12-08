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

  it('agrupa as notas erradas, da mais errada para a menos', () => {
    wrapper = mount(ResultPanel, {
      props: {
        timeMs: 1,
        success: 15,
        error: 4,
        mistakes: ['Fá', 'Dó', 'Fá', 'Fá'],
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
});
