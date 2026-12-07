import { describe, it, expect } from 'vitest';
import { notas } from '../AllPositionNotas.js';
import { useChords } from '../../hooks/useChords.js';

describe('nomes das notas e das claves', () => {
  it('as notas usam os nomes em português com acento', () => {
    expect(notas.map(n => n.name)).toEqual([
      'Dó',
      'Ré',
      'Mi',
      'Fá',
      'Sol',
      'Lá',
      'Si',
    ]);
  });

  it('a clave de Dó informa a linha', () => {
    const { typeClave, toggleClave, resetState } = useChords();
    resetState();
    const textos: string[] = [];
    for (let i = 0; i < 4; i++) {
      textos.push(typeClave.value.text);
      toggleClave();
    }
    expect(textos).toEqual(['Sol', 'Fá', 'Dó (4ª linha)', 'Dó (3ª linha)']);
  });
});
