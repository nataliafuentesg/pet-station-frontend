<template>
  <div class="space-y-3">
    <div class="rounded-2xl border border-blue-100 dark:border-blue-500/20 bg-blue-50 dark:bg-blue-500/10 p-4 text-[12px] leading-relaxed text-[#152C77] dark:text-blue-200">
      <template v-if="equilibrio">
        Desde el 15 de diciembre se compara <b>quién marcó qué</b> entre personas del mismo cargo: cuántas veces hizo cada una cada tarea. Las pesadas van primero.
      </template>
      <template v-else>
        Desde el 15 de diciembre las tareas se <b>marcan</b> en Mi Jornada, no se cronometran. Aquí ves qué se hizo y cuántas veces.
      </template>
      <span v-if="incluyeAntes"> Las horas y porcentajes de más abajo solo cuentan hasta el 14 de diciembre.</span>
    </div>

    <p v-if="cargando" class="text-xs text-slate-400">Cargando…</p>
    <p v-else-if="error" class="text-xs font-bold text-red-500">{{ error }}</p>
    <p v-else-if="!cargos.length" class="text-sm text-slate-400 dark:text-white/40">Nadie marcó tareas en este periodo.</p>

    <div v-for="c in cargos" :key="c.cargo" class="bg-white dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10 overflow-x-auto">
      <div class="px-4 pt-4 pb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="text-sm font-bold text-[#152C77] dark:text-white">{{ c.cargo }}</h3>
        <span class="text-[11px] text-slate-500 dark:text-white/50">{{ c.personas.join(' · ') }}</span>
      </div>
      <table class="w-full text-[12px]">
        <thead>
          <tr class="text-left text-[10px] uppercase tracking-wider text-slate-400 dark:text-white/40">
            <th class="px-4 py-2 font-semibold">Tarea</th>
            <th class="px-2 py-2 font-semibold text-right">Veces</th>
            <th class="px-2 py-2 font-semibold text-right">Días</th>
            <th class="px-4 py-2 font-semibold">{{ equilibrio ? 'Quién la hizo' : 'Por persona' }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in ordenar(c.tareas)" :key="t.tarea" class="border-t border-slate-100 dark:border-white/5">
            <td class="px-4 py-2 text-slate-800 dark:text-white/90">
              {{ t.tarea }}
              <span v-if="t.nivel === 'PESADA'" class="ml-1 text-[10px] font-bold text-[#DE1F27]">pesada</span>
            </td>
            <td class="px-2 py-2 text-right font-bold tabular-nums dark:text-white">{{ t.veces }}</td>
            <td class="px-2 py-2 text-right tabular-nums text-slate-500 dark:text-white/50">{{ t.dias }}</td>
            <td class="px-4 py-2">
              <div class="flex flex-wrap gap-1">
                <span v-for="(n, quien) in t.porPersona" :key="quien"
                  class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  :class="equilibrio && desequilibrada(t) && n === max(t) ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200' : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/70'">
                  {{ quien }} {{ n }}
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import api from '@/api/axios'

const INICIO_MARCADO = '2026-12-15'

const props = defineProps({
  desde: { type: String, required: true },
  hasta: { type: String, required: true },
  // Solo un cargo (nombre como en Equipo) o vacío para todos
  cargo: { type: String, default: '' },
  equilibrio: { type: Boolean, default: false },
})

const datos = ref(null)
const cargando = ref(false)
const error = ref('')

const incluyeAntes = computed(() => props.desde && props.desde < INICIO_MARCADO)
const cargos = computed(() => {
  const todos = datos.value?.cargos || []
  const lista = props.cargo ? todos.filter(c => norm(c.cargo).includes(norm(props.cargo)) || norm(props.cargo).includes(norm(c.cargo))) : todos
  // En equilibrio solo tiene sentido donde hay al menos dos personas
  return props.equilibrio ? lista.filter(c => c.personas.length >= 2) : lista
})

function norm(s) {
  return (s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
const max = t => Math.max(...Object.values(t.porPersona))
// Una sola persona hizo 2 de cada 3 veces o más
const desequilibrada = t => Object.keys(t.porPersona).length >= 1 && t.veces >= 3 && max(t) / t.veces >= 0.67
function ordenar(tareas) {
  if (!props.equilibrio) return tareas
  return [...tareas].sort((a, b) => (b.nivel === 'PESADA') - (a.nivel === 'PESADA') || b.veces - a.veces)
}

async function cargar() {
  if (!props.desde || !props.hasta) return
  const desde = props.desde < INICIO_MARCADO ? INICIO_MARCADO : props.desde
  if (desde > props.hasta) {
    datos.value = { cargos: [] }
    return
  }
  cargando.value = true
  error.value = ''
  try {
    datos.value = (await api.get('/admin/jornada/conversacion/marcas', { params: { desde, hasta: props.hasta } })).data
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo cargar lo marcado'
  } finally {
    cargando.value = false
  }
}

watch(() => [props.desde, props.hasta], cargar)
onMounted(cargar)
</script>
