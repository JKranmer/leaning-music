export interface ClaveOption {
  value: 'sol' | 'fa' | 'do' | 'do-line-3';
  /** Nome completo, usado no texto e no leitor de tela. */
  text: string;
  /** Rótulo curto para o seletor de clave. */
  shortText: string;
  /** Qual SVG de clave desenhar. */
  url: 'sol' | 'fa' | 'do';
}

export const CLAVE_OPTIONS: readonly ClaveOption[] = [
  { value: 'sol', text: 'Sol', shortText: 'Sol', url: 'sol' },
  { value: 'fa', text: 'Fá', shortText: 'Fá', url: 'fa' },
  { value: 'do', text: 'Dó (4ª linha)', shortText: 'Dó 4ª linha', url: 'do' },
  {
    value: 'do-line-3',
    text: 'Dó (3ª linha)',
    shortText: 'Dó 3ª linha',
    url: 'do',
  },
];

export const findClave = (value: string): ClaveOption | undefined =>
  CLAVE_OPTIONS.find(option => option.value === value);

/** Valor salvo é uma clave conhecida? (usado ao ler preferências) */
export const isClaveValue = (value: unknown): value is ClaveOption['value'] =>
  typeof value === 'string' && findClave(value) !== undefined;
