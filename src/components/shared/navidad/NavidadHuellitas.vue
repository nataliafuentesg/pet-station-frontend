<template>
  <template v-if="!huellitasApagadas">
    <div class="capa" aria-hidden="true">
      <span v-for="h in huellas" :key="h.id" class="huella"
        :style="{ left: h.x + '%', fontSize: h.tam + 'px', animationDuration: h.dur + 's', animationDelay: h.delay + 's', '--giro': h.giro + 'deg', '--deriva': h.deriva + 'px', '--y': h.y + 'vh', opacity: h.op }">
        <svg viewBox="0 0 24 24"><path :fill="h.color" d="M12 13.5c-2.6 0-5.5 2.3-5.5 4.8 0 1.5 1.2 2.2 2.6 2.2 1.1 0 1.9-.5 2.9-.5s1.8.5 2.9.5c1.4 0 2.6-.7 2.6-2.2 0-2.5-2.9-4.8-5.5-4.8zM5.2 12.8c1.2-.3 1.8-1.9 1.3-3.5S4.6 6.8 3.4 7.1 1.6 9 2.1 10.6s1.9 2.5 3.1 2.2zm3.9-3.4c1.4 0 2.4-1.6 2.4-3.4S10.5 2.5 9.1 2.5 6.7 4.1 6.7 6s1 3.4 2.4 3.4zm5.8 0c1.4 0 2.4-1.6 2.4-3.4s-1-3.5-2.4-3.5-2.4 1.6-2.4 3.5 1 3.4 2.4 3.4zm6.7-2.3c-1.2-.3-2.6.7-3.1 2.2s.1 3.2 1.3 3.5 2.6-.7 3.1-2.2-.1-3.2-1.3-3.5z" /></svg>
      </span>
    </div>
    <button type="button" class="cerrar bg-white/90 text-ps-blue border-slate-200 dark:bg-[#0A0A0A]/85 dark:text-white dark:border-white/10" @click="apagarHuellitas" aria-label="Quitar huellitas navideñas" title="Quitar huellitas">
      🐾 <span>✕</span>
    </button>
  </template>
</template>

<script setup>
import { useNavidad } from '@/composables/useNavidad';

const { huellitasApagadas, apagarHuellitas } = useNavidad();

const colores = ['#DE1F27', '#152C77', '#94A3B8', '#F5B301'];
const cantidad = typeof window !== 'undefined' && window.innerWidth < 640 ? 14 : 26;
const huellas = Array.from({ length: cantidad }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  tam: 10 + Math.random() * 12,
  dur: 12 + Math.random() * 14,
  delay: -Math.random() * 26,
  giro: Math.random() * 360,
  y: 10 + Math.random() * 80,
  deriva: (Math.random() - 0.5) * 120,
  op: 0.25 + Math.random() * 0.35,
  color: colores[i % colores.length],
}));
</script>

<style scoped>
.capa {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 90; /* por debajo de la barra (100), los modales y el chat */
}
.huella {
  position: absolute;
  top: -40px;
  width: 1em;
  height: 1em;
  animation-name: caer;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}
.huella svg { width: 100%; height: 100%; display: block; }
@keyframes caer {
  from { transform: translate3d(0, 0, 0) rotate(var(--giro)); }
  to { transform: translate3d(var(--deriva), 110vh, 0) rotate(calc(var(--giro) + 160deg)); }
}
.cerrar {
  position: fixed;
  left: 1rem;
  bottom: 8.5rem; /* encima de la barra inferior del celular */
  z-index: 950;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  border-width: 1px;
  border-style: solid;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(6px);
  cursor: pointer;
}
.cerrar span { font-size: 10px; opacity: 0.6; }
@media (min-width: 1024px) {
  .cerrar { bottom: 1.5rem; left: 1.5rem; }
}
@media (prefers-reduced-motion: reduce) {
  .huella { animation: none; top: var(--y); transform: rotate(var(--giro)); }
  .huella:nth-child(n + 9) { display: none; }
}
</style>
