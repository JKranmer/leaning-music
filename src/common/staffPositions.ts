import { allPositionNotas } from './AllPositionNotas.js';

/**
 * Descrição legível de cada posição (top em px) da pauta do jogo. A posição
 * é a mesma em todas as claves: o que muda entre elas é o nome da nota, por
 * isso o texto fala só de linhas e espaços. Contagem de baixo para cima,
 * como se lê a pauta; os limites de linha suplementar são os mesmos de
 * ledgerLines.ts e useGameState.classOutPauta.
 */
const DESCRIPTIONS: Readonly<Record<number, string>> = {
  146: 'abaixo da 2ª linha suplementar inferior',
  134: '2ª linha suplementar inferior',
  122: 'abaixo da 1ª linha suplementar inferior',
  109: '1ª linha suplementar inferior',
  98: 'abaixo da 1ª linha',
  86: '1ª linha',
  74: '1º espaço',
  61: '2ª linha',
  49: '2º espaço',
  37: '3ª linha',
  25: '3º espaço',
  12: '4ª linha',
  0: '4º espaço',
  [-12]: '5ª linha',
  [-23]: 'acima da 5ª linha',
  [-35]: '1ª linha suplementar superior',
  [-47]: 'acima da 1ª linha suplementar superior',
  [-60]: '2ª linha suplementar superior',
  [-72]: 'acima da 2ª linha suplementar superior',
};

/** Ex.: 12 → "4ª linha"; 109 → "1ª linha suplementar inferior". */
export const describeStaffPosition = (position: number): string =>
  Object.prototype.hasOwnProperty.call(DESCRIPTIONS, position)
    ? DESCRIPTIONS[position]
    : '';

/**
 * Posições da rodada de revisão ("Treinar estas notas"): cada posição
 * errada uma única vez, como na rodada normal. A ordem não importa: o
 * useGameState sorteia a próxima nota entre as que faltam.
 */
export const buildReviewPositions = (
  mistakePositions: readonly number[],
): number[] => [
  ...new Set(mistakePositions.filter(p => allPositionNotas.includes(p))),
];

/** Nota errada numa rodada: a resposta certa e, nas notas isoladas, onde ela estava. */
export interface RoundMistake {
  name: string;
  /** Posição (top em px) na pauta; ausente nos acordes. */
  position?: number;
}
