import { describe, it, expect, vi, afterEach } from 'vitest';
import { useGameState } from '../useGameState.js';
import { allPositionNotas } from '../../common/AllPositionNotas.js';

/** Joga uma rodada inteira e devolve as posições sorteadas, na ordem. */
const jogarRodada = (game: ReturnType<typeof useGameState>): number[] => {
  const sorteadas: number[] = [];
  game.isStart.value = true;
  game.initGame();
  while (!game.messageEnd.value) {
    sorteadas.push(game.gameState.value.currentPosition);
    game.proceedToNextNote();
    if (sorteadas.length > allPositionNotas.length) break; // proteção contra laço infinito
  }
  return sorteadas;
};

describe('useGameState', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initGame carrega as 19 posições e sorteia uma delas', () => {
    const game = useGameState();
    game.isStart.value = true;
    game.initGame();
    expect(game.positionNotas.value).toHaveLength(19);
    expect(allPositionNotas).toContain(game.gameState.value.currentPosition);
    expect(game.gameState.value.isGameActive).toBe(true);
  });

  it('initGame não altera a lista original de posições', () => {
    const copia = [...allPositionNotas];
    jogarRodada(useGameState());
    expect(allPositionNotas).toEqual(copia);
  });

  it('sorteia as 19 posições sem repetir e termina depois da 19ª', () => {
    for (let rodada = 0; rodada < 20; rodada++) {
      const sorteadas = jogarRodada(useGameState());
      expect(sorteadas).toHaveLength(19);
      expect([...sorteadas].sort((a, b) => a - b)).toEqual(allPositionNotas);
    }
  });

  it('fica ativo até a última nota e inativo ao terminar', () => {
    const game = useGameState();
    game.isStart.value = true;
    game.initGame();
    for (let i = 0; i < 18; i++) {
      game.proceedToNextNote();
      expect(game.gameState.value.isGameActive).toBe(true);
    }
    expect(game.positionNotas.value).toHaveLength(1);
    game.proceedToNextNote();
    expect(game.messageEnd.value).toBe(true);
    expect(game.gameState.value.isGameActive).toBe(false);
  });

  it('com sorteio sempre no primeiro índice, percorre as posições em ordem', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(jogarRodada(useGameState())).toEqual(allPositionNotas);
  });

  it('com sorteio sempre no último índice, percorre as posições em ordem inversa', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999999);
    expect(jogarRodada(useGameState())).toEqual([...allPositionNotas].reverse());
  });

  it('initGame reinicia uma rodada terminada', () => {
    const game = useGameState();
    jogarRodada(game);
    game.initGame();
    expect(game.messageEnd.value).toBe(false);
    expect(game.positionNotas.value).toHaveLength(19);
  });

  it.each([
    [-72, 'out top second_line'],
    [-47, 'out top'],
    [-23, ''],
    [109, 'out bottom'],
    [146, 'out bottom second_line'],
  ])('classOutPauta para a posição %i é "%s"', (posicao, classe) => {
    const game = useGameState();
    game.positionNotas.value = [posicao];
    game.positionNota.value = 0;
    expect(game.classOutPauta.value).toBe(classe);
  });

  it('initGame com posições: a rodada tem só elas, sem repetir, e termina', () => {
    const game = useGameState();
    const revisao = [12, 109, -60];
    game.isStart.value = true;
    game.initGame(revisao);
    expect(game.positionNotas.value).toHaveLength(3);
    const sorteadas: number[] = [];
    while (!game.messageEnd.value && sorteadas.length < 10) {
      sorteadas.push(game.gameState.value.currentPosition);
      game.proceedToNextNote();
    }
    expect([...sorteadas].sort((a, b) => a - b)).toEqual([-60, 12, 109]);
    // a lista recebida não é consumida pela rodada
    expect(revisao).toEqual([12, 109, -60]);
  });

  it('initGame com lista vazia volta às 19 posições', () => {
    const game = useGameState();
    game.initGame([]);
    expect(game.positionNotas.value).toEqual(allPositionNotas);
  });
});
