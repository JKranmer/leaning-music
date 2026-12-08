<template>
  <div class="mx-auto w-full max-w-3xl px-6 py-12 sm:py-16">
    <RouterLink
      :to="{ name: 'home' }"
      class="text-sm text-stone-300 no-underline hover:text-white hover:underline"
      ><span aria-hidden="true">← </span>Início</RouterLink
    >

    <header class="mt-6">
      <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">
        Sobre o Harmony
      </h1>
      <p class="mt-4 text-lg text-stone-200">
        Um treino rápido de leitura de partitura, em qualquer clave.
      </p>
    </header>

    <section aria-labelledby="sobre-autor" class="mt-12">
      <h2 id="sobre-autor" class="text-2xl font-bold text-white">Quem fez</h2>
      <p class="mt-3 text-stone-200">
        Sou <strong class="text-white">Jonathas Kranmer Silva</strong>,
        desenvolvedor fullstack, formado em Sistemas para Internet e
        pós-graduado em IA e Automação.
      </p>
      <p class="mt-3 text-stone-200">
        Estudo música desde os 5 anos de idade, sempre com instrumentos
        melódicos. Toco trompete e estou aprendendo piano.
      </p>
    </section>

    <section aria-labelledby="sobre-motivo" class="mt-10">
      <h2 id="sobre-motivo" class="text-2xl font-bold text-white">
        Por que criei
      </h2>
      <p class="mt-3 text-stone-200">
        Sempre estudei instrumentos melódicos. Criei o Harmony para exercitar a
        leitura de outras claves e para me ajudar nos instrumentos harmônicos,
        como o piano, que estou aprendendo.
      </p>
    </section>

    <section aria-labelledby="sobre-materias" class="mt-10">
      <h2 id="sobre-materias" class="text-2xl font-bold text-white">
        O que você treina
      </h2>
      <ul class="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2">
        <li
          v-for="topic in topics"
          :key="topic.title"
          class="rounded-lg border-2 border-primary-500 bg-primary-900 p-5"
        >
          <h3 class="text-lg font-bold text-white">{{ topic.title }}</h3>
          <p class="mt-2 text-stone-200">{{ topic.description }}</p>
        </li>
      </ul>
    </section>

    <section aria-labelledby="sobre-contato" class="mt-10">
      <h2 id="sobre-contato" class="text-2xl font-bold text-white">Contato</h2>
      <ul class="mt-4 flex list-none flex-wrap gap-4 p-0">
        <li v-for="link in links" :key="link.href">
          <a
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-block rounded-lg border-2 border-primary-500 bg-primary-900 px-5 py-3 font-bold text-teal-300 no-underline transition-colors hover:border-teal-300 hover:bg-primary-500/20"
            >{{ link.label }}<span class="sr-only"> (abre em nova aba)</span
            ><span aria-hidden="true"> ↗</span></a
          >
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

const topics = [
  {
    title: 'Claves',
    description:
      'Sol, Fá, Dó na 3ª linha (a da viola) e Dó na 4ª linha (usada no violoncelo, no fagote e no trombone em registro agudo).',
  },
  {
    title: 'Leitura de notas na pauta',
    description:
      'As cinco linhas, os espaços e duas linhas suplementares acima e abaixo: 19 posições por rodada.',
  },
  {
    title: 'Nomes e cifras',
    description:
      'Dó, Ré, Mi, Fá, Sol, Lá, Si e a cifra correspondente (C, D, E, F, G, A, B), que também serve de atalho no teclado.',
  },
  {
    title: 'Intervalos',
    description:
      'A partir da nota na pauta, encontre a nota uma 2ª, 3ª, 4ª, 5ª, 6ª ou 7ª acima.',
  },
  {
    title: 'Acordes (tríades)',
    description:
      'Reconheça a tônica de acordes de três notas, em posição fundamental e invertidos.',
  },
  {
    title: 'Revisão dos erros',
    description:
      'No fim de uma rodada de leitura em Encontre a nota, veja onde estava cada nota errada e treine só essas.',
  },
] as const;

const links = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/jonathas-kranmer-silva/',
  },
  {
    label: 'Código no GitHub',
    href: 'https://github.com/JKranmer/leaning-music',
  },
] as const;
</script>
