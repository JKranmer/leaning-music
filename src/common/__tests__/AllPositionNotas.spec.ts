import { describe, it, expect } from 'vitest';
import {
  AllLabelPositionNotas,
  AllLabelPositionNotasDo,
  AllLabelPositionNotasDo3,
  AllLabelPositionNotasFa,
  ClaveLabel,
  allPositionNotas,
  notas,
} from '../AllPositionNotas.js';

type ClaveKey = `${ClaveLabel}`;

const claves: { nome: string; key: ClaveKey; labels: Record<string, string | number> }[] = [
  { nome: 'Sol', key: ClaveLabel.sol, labels: AllLabelPositionNotas },
  { nome: 'Fá', key: ClaveLabel.fa, labels: AllLabelPositionNotasFa },
  { nome: 'Dó (4ª linha)', key: ClaveLabel.do, labels: AllLabelPositionNotasDo },
  {
    nome: 'Dó (3ª linha)',
    key: ClaveLabel['do-line-3'],
    labels: AllLabelPositionNotasDo3,
  },
];

const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

/** Grau diatônico absoluto de um label como "A4" (C0 = 0). */
const grau = (label: string): number => {
  const letra = label[0];
  const oitava = Number(label.slice(1));
  return oitava * 7 + LETRAS.indexOf(letra);
};

/** Pares [label, posição] de um enum numérico do TypeScript. */
const entradas = (labels: Record<string, string | number>): [string, number][] =>
  Object.entries(labels).filter(
    (par): par is [string, number] => typeof par[1] === 'number',
  );

describe('allPositionNotas', () => {
  it('tem 19 posições distintas, da mais aguda (menor top) para a mais grave', () => {
    expect(allPositionNotas).toHaveLength(19);
    expect(new Set(allPositionNotas).size).toBe(19);
    const ordenado = [...allPositionNotas].sort((a, b) => a - b);
    expect(allPositionNotas).toEqual(ordenado);
  });
});

describe.each(claves)('clave de $nome', ({ key, labels }) => {
  it('cada uma das 19 posições pertence a exatamente uma nota de `notas`', () => {
    for (const posicao of allPositionNotas) {
      const donas = notas.filter(n => n[key].includes(posicao));
      expect(donas, `posição ${posicao}`).toHaveLength(1);
    }
  });

  it('`notas` não declara posições fora de allPositionNotas', () => {
    const todas = notas.flatMap(n => n[key]);
    expect(todas).toHaveLength(19);
    for (const posicao of todas) {
      expect(allPositionNotas).toContain(posicao);
    }
  });

  it('o enum de labels cobre as 19 posições, uma vez cada', () => {
    const posicoes = entradas(labels).map(([, p]) => p);
    expect(posicoes).toHaveLength(19);
    expect([...posicoes].sort((a, b) => a - b)).toEqual(allPositionNotas);
  });

  it('o label de cada posição tem a mesma cifra da nota de `notas` naquela posição', () => {
    for (const [label, posicao] of entradas(labels)) {
      const nota = notas.find(n => n[key].includes(posicao));
      expect(nota?.cifra, `${label} = ${posicao}`).toBe(label[0]);
    }
  });

  it('subir uma posição na pauta sobe exatamente um grau diatônico', () => {
    const porPosicaoDesc = entradas(labels).sort((a, b) => b[1] - a[1]);
    for (let i = 1; i < porPosicaoDesc.length; i++) {
      const [anterior] = porPosicaoDesc[i - 1];
      const [atual] = porPosicaoDesc[i];
      expect(grau(atual) - grau(anterior), `${anterior} -> ${atual}`).toBe(1);
    }
  });
});

describe('referências de cada clave', () => {
  // top 37 é a linha do meio (3ª linha) e top 12 é a 4ª linha da pauta
  it('Sol: Sol4 na 2ª linha (top 61)', () => {
    expect(AllLabelPositionNotas.G4).toBe(61);
  });
  it('Fá: Fá3 na 4ª linha (top 12)', () => {
    expect(AllLabelPositionNotasFa.F3).toBe(12);
  });
  it('Dó (4ª linha): Dó4 na 4ª linha (top 12)', () => {
    expect(AllLabelPositionNotasDo.C4).toBe(12);
  });
  it('Dó (3ª linha): Dó4 na 3ª linha (top 37) e Lá4/Si4/Dó5 em -23/-35/-47', () => {
    expect(AllLabelPositionNotasDo3.C4).toBe(37);
    expect(AllLabelPositionNotasDo3.A4).toBe(-23);
    expect(AllLabelPositionNotasDo3.B4).toBe(-35);
    expect(AllLabelPositionNotasDo3.C5).toBe(-47);
  });
});
