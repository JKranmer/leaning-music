import { describe, it, expect } from 'vitest';
import { allPositionNotas } from '../AllPositionNotas.js';
import { buildReviewPositions, describeStaffPosition } from '../staffPositions.js';

describe('describeStaffPosition', () => {
  it('as cinco linhas da pauta, de baixo para cima', () => {
    expect(describeStaffPosition(86)).toBe('1ª linha');
    expect(describeStaffPosition(61)).toBe('2ª linha');
    expect(describeStaffPosition(37)).toBe('3ª linha');
    expect(describeStaffPosition(12)).toBe('4ª linha');
    expect(describeStaffPosition(-12)).toBe('5ª linha');
  });

  it('os quatro espaços, de baixo para cima', () => {
    expect(describeStaffPosition(74)).toBe('1º espaço');
    expect(describeStaffPosition(49)).toBe('2º espaço');
    expect(describeStaffPosition(25)).toBe('3º espaço');
    expect(describeStaffPosition(0)).toBe('4º espaço');
  });

  it('logo abaixo e logo acima da pauta', () => {
    expect(describeStaffPosition(98)).toBe('abaixo da 1ª linha');
    expect(describeStaffPosition(-23)).toBe('acima da 5ª linha');
  });

  it('linhas suplementares inferiores e os espaços abaixo delas', () => {
    expect(describeStaffPosition(109)).toBe('1ª linha suplementar inferior');
    expect(describeStaffPosition(122)).toBe(
      'abaixo da 1ª linha suplementar inferior',
    );
    expect(describeStaffPosition(134)).toBe('2ª linha suplementar inferior');
    expect(describeStaffPosition(146)).toBe(
      'abaixo da 2ª linha suplementar inferior',
    );
  });

  it('linhas suplementares superiores e os espaços acima delas', () => {
    expect(describeStaffPosition(-35)).toBe('1ª linha suplementar superior');
    expect(describeStaffPosition(-47)).toBe(
      'acima da 1ª linha suplementar superior',
    );
    expect(describeStaffPosition(-60)).toBe('2ª linha suplementar superior');
    expect(describeStaffPosition(-72)).toBe(
      'acima da 2ª linha suplementar superior',
    );
  });

  it('cada uma das 19 posições tem uma descrição única', () => {
    const textos = allPositionNotas.map(describeStaffPosition);
    expect(textos.every(t => t.length > 0)).toBe(true);
    expect(new Set(textos).size).toBe(19);
  });

  it('posição fora da pauta do jogo devolve texto vazio', () => {
    expect(describeStaffPosition(5)).toBe('');
    expect(describeStaffPosition(Number.NaN)).toBe('');
  });
});

describe('buildReviewPositions', () => {
  it('sem erros, a lista fica vazia', () => {
    expect(buildReviewPositions([])).toEqual([]);
  });

  it('cada posição errada entra uma vez só, na ordem do primeiro erro', () => {
    expect(buildReviewPositions([12, 109, 12, -60, 109])).toEqual([
      12, 109, -60,
    ]);
  });

  it('descarta posições que não existem na rodada', () => {
    expect(buildReviewPositions([5, 0, Number.NaN, 146])).toEqual([0, 146]);
  });

  it('não altera a lista recebida', () => {
    const erros = [12, 12];
    buildReviewPositions(erros);
    expect(erros).toEqual([12, 12]);
  });
});
