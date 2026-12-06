<script setup>
import { ref, computed, watch } from 'vue';
import ortopediaPrecios from './ortopediaPrecios.json';
import { useWaTracking } from '@/composables/useWaTracking';

const props = defineProps({
  telefono: { type: String, required: true },
});
const emit = defineEmits(['agendar']);

const { trackWaClick } = useWaTracking();
const { diagnosticos } = ortopediaPrecios;
// El público llega más por rodilla y cadera; la lista en PDF va por orden anatómico
const ORDEN_ZONAS = ['rodilla', 'cadera', 'femur', 'tibia', 'humero', 'codo', 'hombro', 'antebrazo', 'cabeza', 'otros'];
const zonas = ORDEN_ZONAS.map((id) => ortopediaPrecios.zonas.find((z) => z.id === id));

const zona = ref('rodilla');
const busqueda = ref('');
const elegido = ref(null);
const tecnica = ref(null);

const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const lista = computed(() => {
  const q = normalizar(busqueda.value.trim());
  if (q) {
    const palabras = q.split(/\s+/);
    return diagnosticos.filter((d) => {
      const texto = normalizar(`${d.nombre} ${d.claves} ${d.tecnicas.map((t) => t.nombre).join(' ')}`);
      return palabras.every((p) => texto.includes(p));
    });
  }
  return diagnosticos.filter((d) => d.zona === zona.value);
});

watch(lista, (l) => {
  if (!l.includes(elegido.value)) elegir(l[0] || null);
}, { immediate: true });

function elegir(d) {
  elegido.value = d;
  tecnica.value = d && d.tecnicas.length === 1 ? d.tecnicas[0] : null;
}

const pesos = (n) => '$' + n.toLocaleString('es-CO');

const rango = computed(() => {
  if (!elegido.value) return null;
  const precios = elegido.value.tecnicas.map((t) => t.precio).filter((p) => p != null);
  if (!precios.length) return null;
  const min = Math.min(...precios);
  const max = Math.max(...precios);
  return min === max ? pesos(min) : `${pesos(min)} – ${pesos(max)}`;
});

function agendarEnLinea() {
  const d = elegido.value;
  let motivo = d ? `Diagnóstico: ${d.nombre}` : '';
  if (d && tecnica.value) motivo += ` · ${tecnica.value.nombre}`;
  emit('agendar', motivo);
}

const waLink = computed(() => {
  const d = elegido.value;
  let msj = 'Hola Pet Station! 🐾 Quiero una valoración de ortopedia con el Dr. Fontecha.';
  if (d) {
    msj += `\n\nDiagnóstico: *${d.nombre}*`;
    if (tecnica.value) {
      msj += `\nProcedimiento: ${tecnica.value.nombre}`;
      if (tecnica.value.precio != null) msj += `\nValor en el cotizador: ${pesos(tecnica.value.precio)}`;
    } else if (rango.value) {
      msj += `\nRango en el cotizador: ${rango.value}`;
    }
  }
  if (!rango.value) msj += '\n\n¿Me pueden enviar la cotización?';
  return `https://wa.me/${props.telefono}?text=${encodeURIComponent(msj)}`;
});
</script>

<template>
  <div class="bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-[2.5rem] p-5 md:p-10">
    <div class="grid lg:grid-cols-[1fr_1.1fr] gap-8 lg:gap-10">

      <!-- Elegir diagnóstico -->
      <div class="min-w-0 space-y-5">
        <label class="block">
          <span class="block text-[10px] font-black uppercase tracking-widest text-[#152C77] dark:text-white mb-2">1 · Busca el diagnóstico</span>
          <input v-model="busqueda" type="search" placeholder="Ej: ligamento cruzado, rótula, fractura de fémur"
            class="w-full h-14 px-5 rounded-2xl border-2 border-slate-200 dark:border-white/10 bg-white dark:bg-[#0b0b0b] text-slate-800 dark:text-white placeholder:text-slate-400 focus:border-[#152C77] dark:focus:border-white/40 outline-none transition-colors" />
        </label>

        <div v-if="!busqueda.trim()" class="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none]">
          <button v-for="z in zonas" :key="z.id" type="button" @click="zona = z.id"
            class="shrink-0 h-10 px-4 rounded-full border-2 text-[11px] font-black uppercase tracking-wide transition-colors"
            :class="zona === z.id
              ? 'bg-[#152C77] border-[#152C77] text-white'
              : 'bg-white dark:bg-transparent border-slate-200 dark:border-white/15 text-[#152C77] dark:text-white hover:border-[#152C77]'">
            {{ z.nombre }}
          </button>
        </div>

        <ul class="space-y-2" role="listbox" aria-label="Diagnósticos">
          <li v-for="d in lista" :key="d.nombre">
            <button type="button" role="option" :aria-selected="elegido === d" @click="elegir(d)"
              class="w-full text-left px-5 py-4 rounded-2xl border-2 font-bold transition-colors"
              :class="elegido === d
                ? 'border-[#DE1F27] bg-white dark:bg-white/10 text-[#152C77] dark:text-white'
                : 'border-transparent bg-white/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:border-slate-200 dark:hover:border-white/15'">
              {{ d.nombre }}
            </button>
          </li>
          <li v-if="!lista.length" class="px-5 py-6 rounded-2xl bg-white/70 dark:bg-white/5 text-slate-500 text-sm">
            No encontramos ese diagnóstico. Escríbenos por WhatsApp y te ayudamos a cotizarlo.
          </li>
        </ul>
      </div>

      <!-- Resultado -->
      <div v-if="elegido" class="min-w-0 bg-white dark:bg-[#0b0b0b] rounded-[2rem] border border-slate-100 dark:border-white/10 p-6 md:p-8 flex flex-col lg:sticky lg:top-32 self-start w-full" aria-live="polite">
          <span class="text-[10px] font-black uppercase tracking-widest text-[#DE1F27]">{{ rango ? '2 · Valor estimado' : '2 · Tu cotización' }}</span>
          <h3 class="text-2xl md:text-3xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-tight mt-2">{{ elegido.nombre }}</h3>
          <p v-if="rango" class="text-3xl md:text-4xl font-[1000] text-[#152C77] dark:text-white mt-4 tracking-tight">{{ rango }}</p>
          <p v-else class="text-xl font-[1000] text-[#152C77] dark:text-white mt-4">Pídenos la cotización por WhatsApp</p>

          <p v-if="elegido.tecnicas.length > 1" class="text-sm text-slate-500 dark:text-slate-400 mt-5 mb-2">
            Según la técnica. El Dr. Fontecha define cuál es la indicada en la valoración:
          </p>
          <ul class="divide-y divide-slate-100 dark:divide-white/10" :class="elegido.tecnicas.length === 1 ? 'mt-5' : ''">
            <li v-for="t in elegido.tecnicas" :key="t.nombre">
              <button type="button" @click="tecnica = tecnica === t ? null : t"
                class="w-full flex items-start justify-between gap-4 py-3 text-left group"
                :aria-pressed="tecnica === t">
                <span class="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                  <span class="mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 transition-colors"
                    :class="tecnica === t ? 'border-[#DE1F27] bg-[#DE1F27]' : 'border-slate-300 dark:border-white/30 group-hover:border-[#152C77]'"></span>
                  {{ t.nombre }}
                </span>
                <span v-if="t.precio != null" class="text-sm font-black whitespace-nowrap" :class="t.precio != null ? 'text-[#152C77] dark:text-white' : 'text-slate-400'">
                  {{ pesos(t.precio) }}
                </span>
              </button>
            </li>
          </ul>

          <p v-if="elegido.nota" class="text-sm text-slate-600 dark:text-slate-400 mt-4 bg-slate-50 dark:bg-white/5 rounded-xl p-4">{{ elegido.nota }}</p>

          <a :href="waLink" target="_blank" rel="noopener" @click="trackWaClick('ortopedia-cotizador')"
            class="mt-6 inline-flex items-center justify-center gap-3 bg-[#152C77] hover:bg-[#DE1F27] text-white px-6 py-5 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest shadow-xl transition-all hover:scale-[1.02] active:scale-95">
            💬 {{ rango ? 'Enviar cotización por WhatsApp' : 'Pedir cotización por WhatsApp' }}
          </a>
          <button type="button" @click="agendarEnLinea"
            class="mt-3 inline-flex items-center justify-center gap-2 border-2 border-[#152C77] dark:border-white/30 text-[#152C77] dark:text-white px-6 py-4 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest hover:border-[#DE1F27] hover:text-[#DE1F27] transition-colors">
            📅 Agendar valoración en línea
          </button>
          <p v-if="rango" class="text-xs text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
            Valor estimado de la cirugía en pesos colombianos.
            Es una guía: el presupuesto final te lo da Pet Station después de valorar a tu mascota y revisar sus radiografías.
          </p>
      </div>

    </div>
  </div>
</template>
