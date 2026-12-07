import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mount } from '@vue/test-utils';
import StaffFrame from '../StaffFrame.vue';

const fonte = (rel: string) =>
  readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

describe('StaffFrame (D11)', () => {
  it('envolve o conteúdo numa caixa externa reservada e numa interna escalada', () => {
    const wrapper = mount(StaffFrame, { slots: { default: '<p id="pauta">x</p>' } });
    const frame = wrapper.get('[data-staff-frame]');
    expect(frame.get('.staff-frame__inner #pauta').text()).toBe('x');
  });

  it('a altura reservada cobre da nota mais aguda (-72) à mais grave (146 + 25)', () => {
    const css = fonte('../StaffFrame.vue');
    const altura = Number(css.match(/--staff-area-h:\s*(\d+)px/)![1]);
    const paddingTop = Number(css.match(/padding-top:\s*(\d+)px/)![1]);
    const margemStaff = 16; // my-4 do Staff
    // topo da pauta dentro da área = padding + margem do Staff
    const topoPauta = paddingTop + margemStaff;
    expect(topoPauta - 72).toBeGreaterThanOrEqual(0); // nota -72 dentro
    expect(topoPauta + 146 + 25).toBeLessThanOrEqual(altura); // nota 146 dentro
  });

  it.each(['../../views/ChordsView.vue', '../../views/SequencyNotesView.vue'])(
    '%s usa a moldura e não escala a pauta com classes scale-*',
    rel => {
      const src = fonte(rel);
      expect(src).toContain('<StaffFrame>');
      expect(src).not.toMatch(/\bscale-1(10|25)\b/);
    },
  );
});
