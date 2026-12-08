<template>
  <div class="mx-auto w-full max-w-3xl px-6 py-12 sm:py-16">
    <header class="text-center">
      <h1 class="text-5xl font-bold tracking-tight sm:text-6xl">Harmony</h1>
      <p class="mx-auto mt-4 max-w-xl text-lg text-stone-200 sm:text-xl">
        Leia partitura mais rápido em 1 minuto por dia, em qualquer clave.
      </p>
    </header>

    <nav aria-label="Modos de treino" class="mt-10 sm:mt-14">
      <ul class="grid list-none gap-4 p-0 sm:grid-cols-2">
        <li v-for="mode in modes" :key="mode.name">
          <RouterLink
            :to="{ name: mode.name }"
            class="group flex h-full flex-col rounded-lg border-2 border-primary-500 bg-primary-900 p-6 text-left no-underline transition-colors hover:border-teal-300 hover:bg-primary-500/20"
          >
            <h2 class="text-2xl font-bold text-white">{{ mode.title }}</h2>
            <p class="mt-2 flex-1 text-stone-200">{{ mode.description }}</p>
            <span
              class="mt-4 font-bold text-teal-300 group-hover:underline"
              aria-hidden="true"
              >Começar →</span
            >
          </RouterLink>
        </li>
      </ul>
    </nav>

    <p class="mt-10 text-center text-sm text-stone-300">
      Claves de Sol, Fá e Dó (3ª e 4ª linha). Funciona no celular e no
      computador, com atalhos de teclado.
    </p>

    <p class="mt-4 text-center text-sm">
      <RouterLink
        :to="{ name: 'sobre' }"
        class="text-teal-300 underline-offset-4 hover:underline"
        >Sobre o Harmony e quem fez</RouterLink
      >
    </p>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

const modes = [
  {
    name: 'chords',
    title: 'Encontre a nota',
    description:
      'Uma nota aparece na pauta: toque no nome dela. São 19 notas por rodada contra o relógio, com modo de intervalos.',
  },
  {
    name: 'sequency_notes',
    title: 'Encontre o acorde',
    description:
      'Um acorde de três notas aparece na pauta: toque na tônica, a nota que dá nome ao acorde. Em posição fundamental e invertido.',
  },
] as const;
</script>
