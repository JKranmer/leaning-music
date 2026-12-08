import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

// path.resolve em vez de new URL('...ico', import.meta.url): o Vite reescreve esse padrão como import de asset.
const here = dirname(fileURLToPath(import.meta.url));
const ico = readFileSync(resolve(here, '../../../public/favicon.ico'));

// md5 do favicon padrão do template Vue (o logo do Vue que aparecia na aba)
const VUE_FAVICON_MD5 = '1ba2ae710d927f13d483fd5d1e548c9b';
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const entries = () => {
  const count = ico.readUInt16LE(4);
  return Array.from({ length: count }, (_, i) => {
    const base = 6 + 16 * i;
    const size = ico.readUInt8(base) || 256;
    const length = ico.readUInt32LE(base + 8);
    const offset = ico.readUInt32LE(base + 12);
    return { size, data: ico.subarray(offset, offset + length) };
  });
};

describe('favicon', () => {
  it('não é o favicon padrão do Vue', () => {
    expect(createHash('md5').update(ico).digest('hex')).not.toBe(VUE_FAVICON_MD5);
  });

  it('é um ICO válido (reservado 0, tipo 1)', () => {
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
  });

  it('tem entradas de 16, 32 e 48 px, cada uma com um PNG do mesmo tamanho', () => {
    const list = entries();
    expect(list.map((e) => e.size).sort((a, b) => a - b)).toEqual([16, 32, 48]);
    for (const { size, data } of list) {
      expect(data.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
      // IHDR: largura e altura em big-endian nos bytes 16 e 20 do PNG
      expect(data.readUInt32BE(16)).toBe(size);
      expect(data.readUInt32BE(20)).toBe(size);
    }
  });
});
