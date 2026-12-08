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
      coverage: {
        provider: 'v8',
        include: ['src/**'],
        exclude: [
          'src/main.ts',
          'src/**/__tests__/**',
          'src/test/**',
          'src/**/*.d.ts',
        ],
        reporter: ['text', 'html'],
        // 1–2 pontos abaixo do medido em 2026-12-07 (96,98% stmts/linhas,
        // 92,08% branches, 93,69% funções): impede regressão sem travar
        // mudanças pequenas
        thresholds: {
          statements: 95,
          lines: 95,
          branches: 90,
          functions: 92,
        },
      },
      root: fileURLToPath(new URL('./', import.meta.url))
    }
  })
)
