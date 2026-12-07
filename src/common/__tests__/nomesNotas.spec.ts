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
    const { typeClave, setClave, claveOptions } = useChords();
    expect(claveOptions.map(c => c.text)).toEqual([
      'Sol',
      'Fá',
      'Dó (4ª linha)',
      'Dó (3ª linha)',
    ]);
    setClave('do-line-3');
    expect(typeClave.value.text).toBe('Dó (3ª linha)');
    setClave('inexistente');
    expect(typeClave.value.text).toBe('Dó (3ª linha)');
    setClave('sol');
  });

  it('cada nota tem só nome, cifra e as posições das 4 claves (sem dado morto)', () => {
    notas.forEach(n =>
      expect(Object.keys(n).sort()).toEqual([
        'cifra',
        'name',
        'position_do',
        'position_do_3',
        'position_fa',
        'position_sol',
      ]),
    );
  });
});
