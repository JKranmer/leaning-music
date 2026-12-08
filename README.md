# 🎼 Harmony — Treino de Leitura de Claves

Jogo web para treinar a **leitura de notas na pauta**. Uma nota (ou um acorde) aparece na partitura e você precisa identificá-la o mais rápido possível, nas claves de **Sol**, **Fá**, **Dó (4ª linha)** e **Dó (3ª linha)**.

Feito com **Vue 3** (Composition API) + **TypeScript**, empacotado com **Vite**, estilizado com **Tailwind CSS** e instalável como **PWA**.

---

## ✨ Funcionalidades

- **Página inicial** com a proposta do app e dois modos de treino:
  - **Encontre a nota:** uma nota aparece na pauta e você responde o nome dela. São 19 posições por rodada (a pauta inteira e mais duas linhas suplementares acima e abaixo), cada uma uma única vez, em ordem aleatória. Tem dois modos:
    - **Leitura:** responda a nota que está na pauta;
    - **Intervalo:** responda a nota que fica o intervalo pedido (2ª a 7ª, fixo ou aleatório) acima da nota da pauta.
  - **Encontre o acorde:** um acorde de três notas aparece na pauta e você responde a tônica. Você escolhe a dificuldade (Fácil ou Médio) e o estado do acorde (Fundamental, Inversão ou Todos).
- **4 claves lado a lado:** Sol, Fá, Dó 4ª linha e Dó 3ª linha, escolhidas com um clique (ou com as setas do teclado). A escolha fica travada durante a rodada.
- **Nomes ou cifras:** os botões mostram `Dó Ré Mi…` ou `C D E…` (botão "Cifra").
- **Aprender com o erro:** depois de um erro, a nota errada continua na pauta por **700 ms**, o botão da resposta certa fica destacado e aparece "Era <nota>". Nesse intervalo os outros botões sinalizam que é preciso aguardar e o cronômetro fica parado: volta de onde estava quando o próximo exercício aparece, então errar não soma tempo.
- **Retorno que não depende só de cor:** ✓/✗ na área da pauta, aviso para leitor de tela e vibração no erro (quando o aparelho suporta). Com `prefers-reduced-motion`, a tela não pisca e só a borda da pauta muda.
- **Painel de resultado** no fim da rodada: tempo, acertos, erros, aproveitamento, as notas que você errou ("Para revisar") e o botão **Jogar novamente**.
- **Recorde pessoal** por modo e por clave, salvo no `localStorage` do navegador:
  - vence o **maior aproveitamento**; no empate, vence o **menor tempo**;
  - uma rodada jogada com **"mostrar resposta"** ligado não conta para o recorde (o painel avisa).
- **Cronômetro** com minutos, segundos e centésimos, medido com `performance.now()`.
- **Atalhos de teclado:** as teclas `C D E F G A B` respondem como os botões. Com a cifra desligada, cada botão mostra sua letra no canto. Atalhos com Ctrl, Alt ou Cmd são ignorados.
- **Som opcional** (desligado por padrão) no modo "Encontre a nota": toca a nota sorteada com Tone.js, com um botão para ouvir de novo.
- **Acessibilidade:** zoom liberado, foco visível em todos os controles, controles como botões de verdade (`aria-pressed`), textos alternativos nas claves e região `aria-live` que anuncia "Acertou" ou "Errou, era Lá".
- **Instalável (PWA):** abre em tela cheia no celular, com nome, cor e ícone próprios.

## 🎮 Como jogar

1. Na página inicial, escolha **Encontre a nota** ou **Encontre o acorde**.
2. Escolha a clave e, se quiser, cifra, modo, som ou "mostrar resposta".
3. Clique em **Iniciar**. O cronômetro começa.
4. Para cada nota (ou acorde), clique no botão certo ou aperte a letra da cifra no teclado.
5. No fim da rodada aparece o painel de resultado, com o seu recorde e as notas para revisar.
6. Clique em **Jogar novamente**, ou troque de clave antes de jogar. **Cancelar** interrompe a rodada em andamento.

## 🚀 Como rodar

Requisitos: **Node 20** e **pnpm 9**. A versão do pnpm está fixada no campo `packageManager` do `package.json`; com o Corepack ativo (`corepack enable`), ela é usada automaticamente.

```bash
git clone https://github.com/JKranmer/leaning-music.git
cd leaning-music
pnpm install
pnpm dev
```

O Vite mostra o endereço no terminal. O app roda em `/leaning-music/`.

### Scripts

| Comando              | O que faz                                                        |
|----------------------|------------------------------------------------------------------|
| `pnpm dev`           | Servidor de desenvolvimento com recarga automática               |
| `pnpm test`          | Roda os testes uma vez (Vitest)                                  |
| `pnpm test:unit`     | Roda os testes em modo watch                                     |
| `pnpm test:coverage` | Roda os testes com cobertura e falha abaixo do mínimo            |
| `pnpm lint:check`    | Confere o lint sem alterar arquivos                              |
| `pnpm lint`          | Roda o lint corrigindo o que for possível                        |
| `pnpm type-check`    | Confere os tipos com `vue-tsc` (TypeScript em modo `strict`)     |
| `pnpm build`         | Type-check + build de produção em `dist/`                        |
| `pnpm preview`       | Serve o build de `dist/` localmente                              |

## 🧪 Qualidade e CI

- Testes com **Vitest** e **Vue Test Utils** em jsdom: tabela de notas das 4 claves, hooks, componentes e rodadas completas dos dois modos.
- Nos testes, o Tone.js é trocado por um dublê (`src/test/stubs/tone.ts`) via alias do Vitest, já que o jsdom não tem Web Audio.
- Cobertura com `@vitest/coverage-v8`, com mínimo configurado no `vitest.config.ts` (90% de statements e linhas, 89% de branches, 88% de funções).
- O workflow `.github/workflows/ci.yml` roda em todo push e pull request: instala com `--frozen-lockfile` e roda lint, type-check, testes com cobertura mínima e build. Qualquer etapa que falhe derruba o job.

## 📦 Deploy

O workflow `.github/workflows/deploy.yml` publica no **GitHub Pages** a cada push na branch `develop` (ou manualmente, por `workflow_dispatch`). Ele instala com `--frozen-lockfile`, gera o build, copia `dist/index.html` para `dist/404.html` (para as rotas da SPA funcionarem ao recarregar a página) e publica a pasta `dist/`.

O caminho base `/leaning-music` está em `base` no `vite.config.ts`, e o `start_url` do manifest do PWA é `/leaning-music/`. Para publicar em outro caminho, altere os dois.

## 🗂️ Estrutura

```
leaning-music/
├── .github/workflows/
│   ├── ci.yml              # Lint, type-check, testes com cobertura e build
│   └── deploy.yml          # Build e publicação no GitHub Pages
├── public/                 # favicon e ícones do PWA (rounded e maskable)
├── src/
│   ├── assets/             # CSS (Tailwind e base) e SVGs das claves
│   ├── common/             # Domínio: tabela de notas por clave, claves, linhas suplementares
│   ├── components/         # Pauta, nota, seletor de clave, botões, placar, painel de resultado…
│   ├── hooks/              # Lógica reutilizável: estado do jogo, cronômetro, retorno, recorde, teclado, áudio…
│   ├── router/             # Rotas (Home e telas de jogo carregadas sob demanda)
│   ├── test/               # Setup dos testes e dublê do Tone.js
│   ├── views/              # Home, "Encontre a nota" (ChordsView) e "Encontre o acorde" (SequencyNotesView)
│   ├── App.vue
│   └── main.ts
├── calcular_acordes.ts     # Script avulso de apoio, fora do app
├── index.html
├── package.json
├── pnpm-lock.yaml
├── tailwind.config.js
├── vite.config.ts          # Vite + manifest do PWA
└── vitest.config.ts        # Testes, alias do Tone.js e cobertura mínima
```

Os testes ficam ao lado do código, em pastas `__tests__/`.

## 🛠️ Tecnologias

| Camada        | Tecnologia                                                        |
|---------------|-------------------------------------------------------------------|
| UI / estado   | Vue 3 (Composition API) + TypeScript (`strict`)                   |
| Rotas         | vue-router (telas de jogo com code splitting)                     |
| Estilos       | Tailwind CSS (PostCSS + Autoprefixer)                             |
| Áudio         | Tone.js                                                           |
| Build         | Vite                                                              |
| Plataforma    | PWA com vite-plugin-pwa (manifest e service worker gerados)       |
| Testes        | Vitest, Vue Test Utils, jsdom, cobertura v8                       |
| Qualidade     | ESLint, Prettier, vue-tsc, GitHub Actions                         |
