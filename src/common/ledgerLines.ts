/**
 * Classes de linha suplementar da pauta (ver estilos em Staff.vue) para um
 * conjunto de posições em px. Mesmos limites usados nas notas isoladas
 * (useGameState.classOutPauta):
 * - acima: < -23 pede a 1ª linha suplementar; < -47 pede a 2ª;
 * - abaixo: > 108 pede a 1ª; > 122 pede a 2ª (122 fica logo abaixo da 1ª
 *   linha e não precisa da 2ª).
 */
export const chordLedgerClass = (positions: readonly number[]): string => {
  if (positions.length === 0) return '';

  let hasTopOut = false;
  let hasBottomOut = false;
  let hasSecondLine = false;

  positions.forEach(position => {
    if (position < -23) {
      hasTopOut = true;
      if (position < -47) hasSecondLine = true;
    } else if (position > 108) {
      hasBottomOut = true;
      if (position > 122) hasSecondLine = true;
    }
  });

  let result = '';
  if (hasTopOut && hasBottomOut) result = 'out top bottom';
  else if (hasTopOut) result = 'out top';
  else if (hasBottomOut) result = 'out bottom';

  if (hasSecondLine) result += ' second_line';
  return result;
};
