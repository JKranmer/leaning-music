import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import MusicalNote from '../MusicalNote.vue';
import ScoreBoard from '../ScoreBoard.vue';

describe('MusicalNote', () => {
  it('é uma cabeça de nota inclinada que mantém a posição recebida', () => {
    const wrapper = mount(MusicalNote, { props: { position: { top: '49px' } } });
    expect(wrapper.classes()).toContain('-rotate-[20deg]');
    expect(wrapper.attributes('style')).toContain('top: 49px');
    // tamanho fixo: as posições em px da pauta dependem dele
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['w-[30px]', 'h-[25px]']),
    );
  });
});

describe('ScoreBoard', () => {
  it('o cronômetro não é mais o título da página e usa dígitos tabulares', () => {
    const wrapper = mount(ScoreBoard, {
      props: {
        timeFormatted: '00:12:34',
        score: { success: 3, error: 1 },
        totalNotes: 19,
        hasAnswer: false,
        isStart: true,
      },
    });
    expect(wrapper.find('h1').exists()).toBe(false);
    const timer = wrapper.get('[role="timer"]');
    expect(timer.text()).toBe('00:12:34');
    expect(timer.classes()).toEqual(
      expect.arrayContaining(['text-4xl', 'sm:text-5xl', 'tabular-nums']),
    );
    expect(wrapper.text()).toContain('4 / 19');
  });
});
