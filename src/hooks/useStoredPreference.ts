import { ref, watch, type Ref } from 'vue';

/**
 * Preferências do usuário (clave, cifra, som, modo…) lembradas entre
 * visitas no localStorage. A versão na chave permite mudar o formato no
 * futuro sem ler valores antigos incompatíveis.
 *
 * Formato da chave: `harmony:pref:v1:<tela>:<opção>`.
 */
export const PREFERENCE_PREFIX = 'harmony:pref:v1:';

export const isBoolean = (value: unknown): value is boolean =>
  typeof value === 'boolean';

export const defaultStorage = (): Storage | null => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    // acesso ao localStorage pode lançar (modo privado, cookies bloqueados)
    return null;
  }
};

const read = <T>(
  storage: Storage | null,
  key: string,
  defaultValue: T,
  validate: (value: unknown) => value is T,
): T => {
  if (!storage) return defaultValue;
  try {
    const raw = storage.getItem(key);
    if (raw === null) return defaultValue;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : defaultValue;
  } catch {
    // JSON inválido ou storage bloqueado: fica o padrão
    return defaultValue;
  }
};

/**
 * Ref que começa com o valor salvo (se válido) ou com o padrão, e grava
 * cada mudança. Falhas do storage nunca quebram a tela: a preferência só
 * deixa de persistir.
 */
export const useStoredPreference = <T>(
  key: string,
  defaultValue: T,
  validate: (value: unknown) => value is T,
  storage: Storage | null = defaultStorage(),
): Ref<T> => {
  const value = ref(read(storage, key, defaultValue, validate)) as Ref<T>;

  // flush síncrono: a gravação acontece na hora da mudança, mesmo que a
  // tela seja desmontada logo em seguida
  watch(
    value,
    current => {
      if (!storage) return;
      try {
        storage.setItem(key, JSON.stringify(current));
      } catch {
        // cota cheia ou storage bloqueado: a preferência só não persiste
      }
    },
    { flush: 'sync' },
  );

  return value;
};
