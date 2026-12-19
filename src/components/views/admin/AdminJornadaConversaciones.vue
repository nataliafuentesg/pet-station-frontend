<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-2">
      <button v-for="s in SUB" :key="s.id" @click="sub = s.id"
        class="px-3 py-2 rounded-xl text-xs font-semibold transition-colors"
        :class="sub === s.id ? 'bg-[#152C77] text-white' : 'bg-white dark:bg-white/5 text-slate-500 dark:text-white/50 border border-slate-100 dark:border-white/10'">
        {{ s.label }}
      </button>
      <input v-if="sub === 'dia'" type="date" v-model="fecha" @change="cargarDia" :class="inputClass" class="ml-auto" />
    </div>

    <!-- ── Así fue el día ── -->
    <template v-if="sub === 'dia'">
      <p class="text-[12px] text-slate-500 dark:text-white/50">
        Lo que cada persona marcó y contó en Mi Jornada. Las ideas son sugeridas: lo que no aparece no es incumplimiento. Desde el 20 de diciembre, entregar turno cierra la jornada.
      </p>
      <p v-if="cargando" class="text-xs text-slate-400">Cargando…</p>
      <p v-else-if="!dia.length" class="text-sm text-slate-400 dark:text-white/40">Nadie registró jornada ese día.</p>
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article v-for="p in dia" :key="p.tutorId" class="bg-white dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10 p-4 space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-[#152C77] dark:text-white">{{ p.cargo }}</h3>
              <p class="text-[11px] text-slate-500 dark:text-white/50">{{ p.nombre }}</p>
              <span v-if="p.entrego" class="inline-block mt-1 text-[10px] font-bold rounded-full px-2 py-0.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">✅ Entregó turno</span>
              <span v-else-if="p.abierta" class="inline-block mt-1 text-[10px] font-bold rounded-full px-2 py-0.5 bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/60">Trabajando</span>
              <span v-else class="inline-block mt-1 text-[10px] font-bold rounded-full px-2 py-0.5 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">⚠️ No entregó turno</span>
            </div>
            <p class="text-[11px] font-semibold text-slate-500 dark:text-white/50 text-right tabular-nums">
              {{ hora(p.inicio) }} – {{ p.fin ? hora(p.fin) : 'sigue' }}<br>{{ dur(p.segundos) }}
            </p>
          </div>

          <div v-if="p.sobrePerros?.length" class="rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/30 px-3 py-2 text-[12px] text-[#152C77] dark:text-blue-200">
            <b>🐾 Sobre los perros:</b> {{ p.sobrePerros.join(' · ') }}
          </div>

          <div v-if="p.paraSiguiente.length" class="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3 py-2 text-[12px] text-amber-900 dark:text-amber-200">
            <b>Para el siguiente turno:</b> {{ p.paraSiguiente.join(' · ') }}
          </div>

          <div v-if="p.hechas.length" class="space-y-1">
            <div v-for="(h, i) in p.hechas" :key="i" class="flex justify-between gap-3 text-[12px]">
              <span class="text-slate-700 dark:text-white/80">{{ h.titulo }}<span v-if="h.nota === 'Contado en el chat'" class="text-slate-400"> · contado</span></span>
              <span class="text-slate-500 dark:text-white/50 font-semibold tabular-nums shrink-0">{{ hora(h.hora) }}</span>
            </div>
          </div>
          <p v-else class="text-[12px] text-slate-400 dark:text-white/40 italic">No marcó nada</p>

          <details v-if="p.mensajes.length" class="text-[12px]">
            <summary class="cursor-pointer font-semibold text-[#152C77] dark:text-white/70">Conversación ({{ p.mensajes.filter(m => m.autor === 'PERSONA').length }} mensajes suyos)</summary>
            <div class="mt-2 space-y-1.5">
              <p v-for="m in p.mensajes" :key="m.id" class="leading-snug whitespace-pre-line"
                :class="m.autor === 'PERSONA' ? 'text-slate-800 dark:text-white' : 'text-slate-500 dark:text-white/50'">
                <b>{{ m.autor === 'PERSONA' ? (m.porVoz ? '🎙 ' : '') + 'Persona' : 'IA' }}:</b> {{ m.texto }}
              </p>
            </div>
          </details>
        </article>
      </div>
    </template>

    <!-- ── Rutinas que cuenta el equipo ── -->
    <template v-if="sub === 'rutinas'">
      <p class="text-[12px] text-slate-500 dark:text-white/50">
        Al entregar turno, la IA hace una de estas preguntas por día, sin repetirle a nadie la misma en 60 días. Con lo que respondan puedes armar las ideas de cada cargo.
      </p>
      <div class="space-y-3">
        <div v-for="q in preguntas" :key="q.id" class="bg-white dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10 p-4 space-y-2"
          :class="q.activa ? '' : 'opacity-60'">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p class="text-[11px] font-semibold text-slate-400 dark:text-white/40 uppercase tracking-wide">{{ q.cargo || 'Todos los cargos' }}</p>
              <p class="text-sm font-bold text-slate-800 dark:text-white">{{ q.texto }}</p>
            </div>
            <div v-if="!soloLectura" class="flex gap-2">
              <button @click="guardarPregunta(q, { activa: !q.activa })" class="text-[11px] font-semibold text-[#152C77] dark:text-white/70 underline">{{ q.activa ? 'Pausar' : 'Activar' }}</button>
              <button @click="borrarPregunta(q)" class="text-[11px] font-semibold text-red-500 underline">Borrar</button>
            </div>
          </div>
          <p v-if="q.comun" class="text-[13px]">
            <b class="text-[#152C77] dark:text-white">{{ q.comun }}</b>
            <span class="text-slate-500 dark:text-white/50"> · coinciden {{ q.coinciden }} de {{ q.respuestas.length }}</span>
          </p>
          <p v-else class="text-[12px] text-slate-400 italic">Aún sin respuestas</p>
          <details v-if="q.respuestas.length" class="text-[12px]">
            <summary class="cursor-pointer text-slate-500 dark:text-white/50">Ver respuestas</summary>
            <p v-for="(r, i) in q.respuestas" :key="i" class="mt-1 text-slate-700 dark:text-white/70">
              {{ r.respuesta }} <span class="text-slate-400">· {{ r.cargo }} · {{ r.nombre }} · {{ r.fecha }}</span>
            </p>
          </details>
        </div>
      </div>

      <form v-if="!soloLectura" @submit.prevent="crearPregunta" class="bg-white dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10 p-4 space-y-3">
        <p class="text-xs font-semibold text-slate-500 dark:text-white/50">Que la IA pregunte otra cosa</p>
        <div class="flex flex-wrap gap-2">
          <select v-model="nuevaPregunta.cargo" :class="inputClass">
            <option value="">Todos los cargos</option>
            <option v-for="c in CARGOS" :key="c" :value="c">{{ c }}</option>
          </select>
          <input v-model="nuevaPregunta.texto" maxlength="300" placeholder="Ej: ¿Qué día lavan los platos de comida a fondo?" :class="inputClass" class="flex-1 min-w-[16rem]" />
        </div>
        <label class="flex items-center gap-2 text-[12px] text-slate-600 dark:text-white/60">
          <input type="checkbox" v-model="nuevaPregunta.conDias" /> Ofrecer los días de la semana como respuesta rápida
        </label>
        <button type="submit" :disabled="!nuevaPregunta.texto.trim()" class="bg-[#152C77] text-white px-4 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-40">Agregar pregunta</button>
      </form>
    </template>

    <!-- ── Ideas del día por cargo ── -->
    <template v-if="sub === 'ideas'">
      <p class="text-[12px] text-slate-500 dark:text-white/50">
        Lo que cada cargo ve como "Ideas para hoy". Son sugerencias: nadie queda en falta por no marcarlas. Si un cargo no tiene ideas aquí, ve sus tareas rápidas.
      </p>
      <div v-for="c in cargosConIdeas" :key="c" class="bg-white dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/10 p-4 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-[#152C77] dark:text-white capitalize">{{ c }}</h3>
          <button v-if="!soloLectura && !ideasDe(c).length" @click="copiarTareas(c)" class="text-[11px] font-semibold text-[#152C77] dark:text-white/70 underline">Empezar con sus tareas rápidas</button>
        </div>
        <div v-for="i in ideasDe(c)" :key="i.id" class="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-white/10 pt-2">
          <input :value="i.titulo" @change="guardarIdea(i, { titulo: $event.target.value })" :disabled="soloLectura" :class="inputClass" class="flex-1 min-w-[12rem]" aria-label="Idea" />
          <input :value="i.hora || ''" @change="guardarIdea(i, { hora: $event.target.value })" :disabled="soloLectura" placeholder="Hacia las…" :class="inputClass" class="w-32" aria-label="Hora" />
          <select :value="i.turno || ''" @change="guardarIdea(i, { turno: $event.target.value })" :disabled="soloLectura" :class="inputClass" aria-label="Turno">
            <option value="">Cualquier turno</option>
            <option value="MANANA">Mañana</option>
            <option value="TARDE">Tarde</option>
          </select>
          <div class="flex gap-0.5" role="group" aria-label="Días">
            <button v-for="(d, n) in DIAS" :key="d" type="button" @click="alternarDia(i, n + 1)" :disabled="soloLectura"
              class="w-7 h-7 rounded-lg text-[10px] font-bold"
              :class="tieneDia(i, n + 1) ? 'bg-[#152C77] text-white' : 'bg-slate-100 dark:bg-white/10 text-slate-400'">{{ d }}</button>
          </div>
          <button v-if="!soloLectura" @click="borrarIdea(i)" class="text-[11px] font-semibold text-red-500 underline">Quitar</button>
        </div>
        <form v-if="!soloLectura" @submit.prevent="crearIdea(c)" class="flex gap-2 pt-2">
          <input v-model="nuevaIdea[c]" maxlength="200" placeholder="Nueva idea" :class="inputClass" class="flex-1" />
          <button type="submit" :disabled="!(nuevaIdea[c] || '').trim()" class="bg-[#152C77] text-white px-3 py-2 rounded-xl text-xs font-semibold disabled:opacity-40">Agregar</button>
        </form>
      </div>
    </template>

    <p v-if="error" class="text-xs font-bold text-red-500">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import api from '@/api/axios'

defineProps({ soloLectura: { type: Boolean, default: false } })

const SUB = [
  { id: 'dia', label: 'Así fue el día' },
  { id: 'rutinas', label: 'Rutinas que cuenta el equipo' },
  { id: 'ideas', label: 'Ideas del día por cargo' },
]
const CARGOS = ['guarderia', 'caja', 'veterinaria', 'conductor', 'contabilidad', 'administrador']
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const DIAS_RESPUESTA = 'Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo|No hay día fijo'
const inputClass = 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-[#152C77]'

const sub = ref('dia')
const hoy = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const fecha = ref(hoy())
const dia = ref([])
const preguntas = ref([])
const ideas = ref([])
const cargando = ref(false)
const error = ref('')
const nuevaPregunta = reactive({ cargo: '', texto: '', conDias: true })
const nuevaIdea = reactive({})

const cargosConIdeas = computed(() => [...new Set([...CARGOS, ...ideas.value.map(i => i.cargo)])])
const ideasDe = c => ideas.value.filter(i => i.cargo === c)

function hora(f) {
  return f ? new Date(f).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : ''
}
function dur(s) {
  const h = Math.floor((s || 0) / 3600), m = Math.floor(((s || 0) % 3600) / 60)
  return h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`
}

async function intentar(fn) {
  error.value = ''
  try {
    return await fn()
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo completar'
  }
}

async function cargarDia() {
  cargando.value = true
  await intentar(async () => { dia.value = (await api.get('/admin/jornada/conversacion/dia', { params: { fecha: fecha.value } })).data })
  cargando.value = false
}
const cargarPreguntas = () => intentar(async () => { preguntas.value = (await api.get('/admin/jornada/conversacion/preguntas')).data })
const cargarIdeas = () => intentar(async () => { ideas.value = (await api.get('/admin/jornada/conversacion/ideas')).data })

async function guardarPregunta(q, cambios) {
  await intentar(() => api.put(`/admin/jornada/conversacion/preguntas/${q.id}`, cambios))
  cargarPreguntas()
}
async function borrarPregunta(q) {
  if (!confirm(`¿Borrar la pregunta "${q.texto}" y sus respuestas?`)) return
  await intentar(() => api.delete(`/admin/jornada/conversacion/preguntas/${q.id}`))
  cargarPreguntas()
}
async function crearPregunta() {
  await intentar(() => api.post('/admin/jornada/conversacion/preguntas', {
    cargo: nuevaPregunta.cargo, texto: nuevaPregunta.texto, opciones: nuevaPregunta.conDias ? DIAS_RESPUESTA : '',
  }))
  nuevaPregunta.texto = ''
  cargarPreguntas()
}

function diasDe(i) {
  return i.dias ? i.dias.split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7]
}
const tieneDia = (i, d) => diasDe(i).includes(d)
function alternarDia(i, d) {
  const set = new Set(diasDe(i))
  set.has(d) ? set.delete(d) : set.add(d)
  if (!set.size) return
  const lista = [...set].sort()
  guardarIdea(i, { dias: lista.length === 7 ? '' : lista.join(',') })
}
async function guardarIdea(i, cambios) {
  await intentar(() => api.put(`/admin/jornada/conversacion/ideas/${i.id}`, cambios))
  cargarIdeas()
}
async function borrarIdea(i) {
  await intentar(() => api.delete(`/admin/jornada/conversacion/ideas/${i.id}`))
  cargarIdeas()
}
async function crearIdea(c) {
  await intentar(() => api.post('/admin/jornada/conversacion/ideas', { cargo: c, titulo: nuevaIdea[c] }))
  nuevaIdea[c] = ''
  cargarIdeas()
}
async function copiarTareas(c) {
  await intentar(async () => { ideas.value = (await api.post('/admin/jornada/conversacion/ideas/desde-tareas-rapidas', { cargo: c })).data })
}

watch(sub, s => {
  if (s === 'rutinas') cargarPreguntas()
  if (s === 'ideas') cargarIdeas()
})
onMounted(cargarDia)
</script>
