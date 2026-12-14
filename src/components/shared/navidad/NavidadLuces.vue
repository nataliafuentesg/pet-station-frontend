<template>
  <div class="luces" aria-hidden="true">
    <svg class="cable" preserveAspectRatio="none" viewBox="0 0 100 10">
      <path d="M0 2 Q5 8 10 2 T20 2 T30 2 T40 2 T50 2 T60 2 T70 2 T80 2 T90 2 T100 2" />
    </svg>
    <span v-for="n in total" :key="n" class="bombillo"
      :style="{ left: `${((n - 0.5) / total) * 100}%`, '--c': colores[n % colores.length], animationDelay: `${(n % 3) * 0.6}s` }" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const colores = ['#DE1F27', '#F5B301', '#152C77', '#16A34A'];
const total = ref(14);

function ajustar() {
  total.value = window.innerWidth < 640 ? 10 : window.innerWidth < 1024 ? 16 : 24;
}
onMounted(() => { ajustar(); window.addEventListener('resize', ajustar); });
onUnmounted(() => window.removeEventListener('resize', ajustar));
</script>

<style scoped>
.luces {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 18px;
  pointer-events: none;
}
.cable {
  position: absolute;
  inset: 0 0 auto 0;
  width: 100%;
  height: 10px;
}
.cable path {
  fill: none;
  stroke: #1f5132;
  stroke-width: 0.6;
  vector-effect: non-scaling-stroke;
  stroke-width: 1.5px;
}
.bombillo {
  position: absolute;
  top: 3px;
  width: 7px;
  height: 11px;
  margin-left: -3.5px;
  border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%;
  background: var(--c);
  box-shadow: 0 0 6px 1px var(--c);
  animation: titilar 1.8s ease-in-out infinite;
}
.bombillo::before {
  content: '';
  position: absolute;
  top: -3px;
  left: 1.5px;
  width: 4px;
  height: 3px;
  border-radius: 1px;
  background: #475569;
}
@keyframes titilar {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; box-shadow: none; }
}
@media (prefers-reduced-motion: reduce) {
  .bombillo { animation: none; }
}
</style>
