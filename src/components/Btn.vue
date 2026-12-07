<template>
  <button
    type="button"
    class="pt-2 pb-1 px-5 border border-transparent rounded-md font-bold uppercase tracking-[1px] cursor-pointer transition-opacity enabled:hover:bg-opacity-80 enabled:active:opacity-50 disabled:cursor-not-allowed disabled:border-dashed disabled:border-stone-500 disabled:bg-primary-900 disabled:text-stone-400 inline-block align-middle"
    :class="
      props.background
        ? `${props.background} text-stone-100`
        : 'bg-stone-300 text-stone-900'
    "
  >
    <slot></slot>
  </button>
</template>

<script lang="ts" setup>
const props = defineProps<{
  background?: string;
}>();
</script>
