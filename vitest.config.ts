import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      // O Tone.js real precisa de Web Audio (ausente no jsdom). Resolver
      // `tone` para um dublê no nível do alias torna isso determinístico:
      // não depende do hoisting de vi.mock nem do cache de módulos.
      alias: [
        {
          find: /^tone$/,
          replacement: fileURLToPath(
            new URL('./src/test/stubs/tone.ts', import.meta.url),
          ),
        },
      ],
      setupFiles: ['./src/test/setup.ts'],
      root: fileURLToPath(new URL('./', import.meta.url))
    }
  })
)
