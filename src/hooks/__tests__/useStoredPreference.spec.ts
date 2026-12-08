import { describe, it, expect, vi } from 'vitest';
import { nextTick } from 'vue';
import {
  useStoredPreference,
  PREFERENCE_PREFIX,
  isBoolean,
} from '../useStoredPreference.js';

const KEY = `${PREFERENCE_PREFIX}teste:opcao`;
const isCor = (v: unknown): v is 'azul' | 'verde' =>
  v === 'azul' || v === 'verde';

/** Storage em memória, como o localStorage, para os testes. */
const memoria = (inicial: Record<string, string> = {}): Storage => {
  const dados = new Map(Object.entries(inicial));
  return {
    get length() {
      return dados.size;
    },
    clear: () => dados.clear(),
    getItem: k => dados.get(k) ?? null,
    key: i => [...dados.keys()][i] ?? null,
    removeItem: k => void dados.delete(k),
    setItem: (k, v) => void dados.set(k, String(v)),
  };
};

describe('useStoredPreference', () => {
  it('a chave segue o formato versionado harmony:pref:v1:', () => {
    expect(PREFERENCE_PREFIX).toBe('harmony:pref:v1:');
  });

  it('sem nada salvo, devolve o padrão e não grava nada', () => {
    const storage = memoria();
    const pref = useStoredPreference(KEY, 'azul', isCor, storage);
    expect(pref.value).toBe('azul');
    expect(storage.getItem(KEY)).toBeNull();
  });

  it('lê o valor salvo quando ele é válido', () => {
    const storage = memoria({ [KEY]: JSON.stringify('verde') });
    expect(useStoredPreference(KEY, 'azul', isCor, storage).value).toBe('verde');
  });

  it('valor salvo que não passa na validação volta ao padrão', () => {
    const storage = memoria({ [KEY]: JSON.stringify('roxo') });
    expect(useStoredPreference(KEY, 'azul', isCor, storage).value).toBe('azul');
  });

  it('JSON inválido volta ao padrão', () => {
    const storage = memoria({ [KEY]: '{não é json' });
    expect(useStoredPreference(KEY, 'azul', isCor, storage).value).toBe('azul');
  });

  it('storage que lança na leitura (modo privado) volta ao padrão', () => {
    const storage = memoria();
    storage.getItem = () => {
      throw new Error('SecurityError');
    };
    expect(useStoredPreference(KEY, 'azul', isCor, storage).value).toBe('azul');
  });

  it('sem storage disponível, funciona só em memória', () => {
    const pref = useStoredPreference(KEY, 'azul', isCor, null);
    pref.value = 'verde';
    expect(pref.value).toBe('verde');
  });

  it('grava em JSON a cada mudança', async () => {
    const storage = memoria();
    const pref = useStoredPreference(KEY, 'azul', isCor, storage);
    pref.value = 'verde';
    await nextTick();
    expect(storage.getItem(KEY)).toBe(JSON.stringify('verde'));
    pref.value = 'azul';
    await nextTick();
    expect(storage.getItem(KEY)).toBe(JSON.stringify('azul'));
  });

  it('erro ao gravar (cota cheia) é ignorado e o valor continua em memória', async () => {
    const storage = memoria();
    const setItem = vi.fn(() => {
      throw new Error('QuotaExceededError');
    });
    storage.setItem = setItem;
    const pref = useStoredPreference(KEY, 'azul', isCor, storage);
    expect(() => {
      pref.value = 'verde';
    }).not.toThrow();
    await nextTick();
    expect(setItem).toHaveBeenCalled();
    expect(pref.value).toBe('verde');
  });

  it('usa o localStorage por padrão', async () => {
    const pref = useStoredPreference(KEY, false, isBoolean);
    pref.value = true;
    await nextTick();
    expect(localStorage.getItem(KEY)).toBe('true');
    expect(useStoredPreference(KEY, false, isBoolean).value).toBe(true);
  });

  it('o localStorage começa limpo em cada teste (setup)', () => {
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('isBoolean aceita só booleanos', () => {
    expect(isBoolean(true)).toBe(true);
    expect(isBoolean(false)).toBe(true);
    expect(isBoolean('true')).toBe(false);
    expect(isBoolean(1)).toBe(false);
  });
});
