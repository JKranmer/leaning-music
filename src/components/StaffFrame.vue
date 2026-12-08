<template>
  <div class="staff-frame" data-staff-frame>
    <div class="staff-frame__inner">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Moldura que amplia a pauta e reserva no layout a altura real da área
 * ampliada.
 *
 * As posições das notas são px fixos relativos ao topo da pauta de 250×100
 * (AllPositionNotas.ts): da mais aguda, top -72, à mais grave, top 146 +
 * 25 de altura da cabeça = 171. As linhas suplementares ficam dentro disso
 * (-48 e 148). Um `transform: scale` sozinho não ocupa espaço no layout,
 * então a nota grave invadia os botões e a aguda subia sobre o placar.
 * Aqui a caixa externa tem exatamente o tamanho da área desenhada × escala,
 * e a interna (tamanho natural) é escalada a partir do canto superior.
 */
</script>

<style scoped>
.staff-frame {
  /* 4 px de folga + 72 acima da pauta + 100 da pauta + 71 abaixo + 4 px */
  --staff-area-h: 251px;
  --staff-area-w: 250px;
  --staff-scale: 1.1;
  position: relative;
  width: calc(var(--staff-area-w) * var(--staff-scale));
  height: calc(var(--staff-area-h) * var(--staff-scale));
}

@media (min-width: 640px) {
  .staff-frame {
    --staff-scale: 1.25;
  }
}

.staff-frame__inner {
  width: var(--staff-area-w);
  height: var(--staff-area-h);
  /* o Staff tem my-4 (16 px): 4 de folga + 72 acima − 16 = 60 */
  padding-top: 60px;
  transform: scale(var(--staff-scale));
  transform-origin: top left;
}
</style>
