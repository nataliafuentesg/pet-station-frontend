<template>
  <section ref="raiz" class="bg-white rounded-[1.75rem] border border-[#E4E8F2] overflow-hidden scroll-mt-4">
    <div class="px-5 pt-4 pb-3 border-b border-[#E4E8F2] flex items-center justify-between gap-3">
      <div>
        <h2 class="text-[15px] font-[900] text-[#152C77]">{{ enEntrega ? 'Entrega de turno' : 'Tu día con la IA' }}</h2>
        <p class="text-[11px] text-[#5B6280]">{{ enEntrega ? 'Respóndeme para seguir · paso ' + pasoEntrega.n + ' de 3' : 'Lo ves tú y la administración' }}</p>
      </div>
    </div>
    <!-- Avance de la entrega: que se entienda que la conversación sigue hasta cerrar -->
    <div v-if="enEntrega" class="px-5 py-2.5 border-b border-[#E4E8F2] bg-white">
      <div class="flex gap-1.5" aria-hidden="true">
        <span v-for="i in 3" :key="i" class="h-1.5 flex-1 rounded-full" :class="i <= pasoEntrega.n ? 'bg-[#152C77]' : 'bg-[#E4E8F2]'"></span>
      </div>
      <p class="mt-1.5 text-[12px] font-semibold text-[#1B2240]">{{ pasoEntrega.texto }}</p>
    </div>

    <div ref="lista" class="px-4 py-4 space-y-3 bg-[#F4F6FB] max-h-[62vh] overflow-y-auto overscroll-contain">
      <p v-if="!mensajes.length && cargando" class="text-[12px] text-[#5B6280] text-center">Cargando…</p>

      <template v-for="(m, n) in mensajes" :key="m.id">
        <!-- Persona -->
        <div v-if="m.autor === 'PERSONA'" class="flex justify-end">
          <div class="max-w-[82%] bg-[#152C77] text-white rounded-[18px] rounded-br-[4px] px-3.5 py-2.5 text-[14px] leading-snug whitespace-pre-line break-words">
            <span v-if="m.porVoz" class="flex items-center gap-1.5 text-[11px] font-bold text-[#C9D4F5] mb-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
              Nota de voz
            </span>
            {{ m.texto }}
          </div>
        </div>
        <!-- IA -->
        <div v-else class="flex gap-2.5 items-start max-w-[92%]">
          <div class="w-8 h-8 shrink-0 rounded-full bg-[#152C77] text-white flex items-center justify-center text-[11px] font-[900]" aria-hidden="true">IA</div>
          <div class="space-y-2 min-w-0">
            <div class="rounded-[18px] rounded-tl-[4px] px-3.5 py-2.5 text-[14px] leading-relaxed whitespace-pre-line break-words border"
              :class="m.tipo === 'CIERRE' ? 'bg-[#EEF8F2] border-[#BFE3CF] text-[#1B2240]' : 'bg-white border-[#E4E8F2] text-[#1B2240]'">
              {{ m.texto }}
            </div>
            <!-- Ideas del día dentro del saludo: se chulean aquí mismo -->
            <div v-if="m.tipo === 'SALUDO' && n === indiceSaludo && ideas" class="rounded-[18px] bg-white border border-[#E4E8F2] p-2 space-y-1.5">
              <p class="px-2 pt-1 flex items-baseline justify-between gap-2">
                <span class="text-[12px] font-[900] text-[#152C77]">Ideas para hoy</span>
                <span class="text-[11px] font-semibold text-[#5B6280]">{{ hechasIdeas }} de {{ ideas.ideas.length }}</span>
              </p>
              <p v-if="!ideas.ideas.length" class="px-2 pb-1 text-[12px] text-[#5B6280]">Hoy no hay ideas sugeridas para tu cargo. Cuéntame lo que hagas.</p>
              <button v-for="(i, k) in ideas.ideas" :key="'i' + k" type="button" @click="alternarIdea(i)" :disabled="ocupadoIdeas || !abierta"
                class="w-full flex items-center gap-2.5 min-h-[48px] px-2.5 py-2 rounded-xl text-left active:bg-[#F4F6FB] disabled:opacity-70"
                :class="i.hecha ? 'bg-[#EEF8F2]' : ''">
                <span class="w-6 h-6 shrink-0 rounded-md flex items-center justify-center"
                  :class="i.hecha ? 'bg-[#1E9E61]' : 'bg-white border-2 border-[#C3CBE0]'">
                  <svg v-if="i.hecha" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                </span>
                <span class="flex-1 min-w-0">
                  <span class="block text-[14px] font-semibold leading-snug" :class="i.hecha ? 'text-[#16774A]' : 'text-[#1B2240]'">{{ i.titulo }}</span>
                  <span v-if="i.hecha || i.hora" class="block text-[11px] text-[#5B6280]">{{ i.hecha ? 'Hecho a las ' + horaCorta(i.hecha) : i.hora }}</span>
                </span>
              </button>
              <template v-if="ideas.otras?.length">
                <p class="px-2 pt-1 text-[11px] font-bold text-[#5B6280]">También hiciste</p>
                <div v-for="o in ideas.otras" :key="o.tareaId" class="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#EEF8F2]">
                  <span class="w-6 h-6 shrink-0 rounded-md bg-[#1E9E61] flex items-center justify-center">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                  </span>
                  <span class="flex-1 min-w-0 text-[13px] font-semibold text-[#16774A] break-words">{{ o.titulo }}</span>
                  <button v-if="o.seQuita && abierta" type="button" @click="quitarIdea(o)" :disabled="ocupadoIdeas" aria-label="Quitar"
                    class="w-8 h-8 shrink-0 rounded-lg text-[#5B6280] active:bg-white flex items-center justify-center disabled:opacity-40">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                </div>
              </template>
            </div>
            <div v-if="n === mensajes.length - 1 && m.opciones?.length && !enviando && abierta" class="flex flex-wrap gap-2">
              <button v-for="o in m.opciones" :key="o" type="button" @click="elegir(o)"
                class="min-h-[40px] px-3.5 rounded-full border-[1.5px] border-[#C3CBE0] bg-white text-[13px] font-semibold text-[#1B2240] active:bg-[#E8EDFA]">
                {{ o }}
              </button>
            </div>
          </div>
        </div>
      </template>

      <div v-if="enviando" class="flex gap-2.5 items-center">
        <div class="w-8 h-8 shrink-0 rounded-full bg-[#152C77] text-white flex items-center justify-center text-[11px] font-[900]" aria-hidden="true">IA</div>
        <span class="text-[13px] text-[#5B6280]">{{ grabacionEnviada ? 'Escuchando tu nota…' : 'Escribiendo…' }}</span>
      </div>
    </div>

    <p v-if="error" class="px-5 pt-3 text-[12px] font-bold text-red-700">{{ error }}</p>

    <template v-if="abierta">
    <p v-if="deVoz && !grabando" class="px-5 pt-3 text-[12px] font-semibold text-[#152C77]">
      🎤 Revisa lo que entendí y corrige si hace falta. Luego toca enviar.
    </p>
    <form @submit.prevent="enviar(texto, deVoz)" class="p-4 flex gap-2.5 items-end">
      <template v-if="!grabando">
        <label for="chat-jornada" class="sr-only">Escríbele a la IA</label>
        <textarea id="chat-jornada" v-model="texto" maxlength="1500" :disabled="enviando" autocomplete="off" :rows="filas"
          :placeholder="enEntrega ? 'Cuéntame tu día…' : 'Cuéntale algo a la IA…'"
          class="flex-1 min-w-0 min-h-[46px] bg-[#F4F6FB] border rounded-[23px] px-4 py-[11px] text-base leading-snug text-[#1B2240] outline-none focus:border-[#152C77] placeholder:text-[#8A90A8] disabled:opacity-60 resize-none"
          :class="deVoz ? 'border-[#152C77]' : 'border-[#D5DBEA]'"></textarea>
        <button v-if="texto.trim()" type="submit" :disabled="enviando" aria-label="Enviar"
          class="w-[46px] h-[46px] shrink-0 rounded-full bg-[#152C77] text-white flex items-center justify-center disabled:opacity-40">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
        <button v-else-if="puedeGrabar" type="button" @click="grabar" :disabled="enviando" aria-label="Grabar nota de voz"
          class="w-[46px] h-[46px] shrink-0 rounded-full bg-[#DE1F27] text-white flex items-center justify-center disabled:opacity-40">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
        </button>
      </template>
      <template v-else>
        <button type="button" @click="cancelarGrabacion" aria-label="Cancelar nota de voz"
          class="w-[46px] h-[46px] shrink-0 rounded-full bg-[#F4F6FB] border border-[#D5DBEA] text-[#5B6280] flex items-center justify-center">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div class="flex-1 min-h-[46px] flex items-center gap-2 px-4 rounded-full bg-[#FDECEC] text-[#B3141B] text-[14px] font-bold">
          <span class="w-2.5 h-2.5 rounded-full bg-[#DE1F27] animate-pulse"></span>
          Grabando · {{ segundosGrabando }} s
        </div>
        <button type="button" @click="detenerYEnviar" aria-label="Enviar nota de voz"
          class="w-[46px] h-[46px] shrink-0 rounded-full bg-[#152C77] text-white flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </template>
    </form>

    <!-- Fijos abajo: almuerzo y salida (la salida es contarle el día a la IA) -->
    <div v-if="!enEntrega" class="px-4 pb-4 grid gap-2.5" :class="puedeAlmorzar ? 'grid-cols-2' : 'grid-cols-1'">
      <button v-if="puedeAlmorzar" type="button" @click="$emit('almuerzo')" :disabled="enviando"
        class="min-h-[56px] rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-900 text-[14px] font-[900] active:scale-[0.99] disabled:opacity-40">
        🍽️ Salgo a almorzar
      </button>
      <button type="button" @click="entregarTurno" :disabled="enviando"
        class="min-h-[56px] rounded-2xl bg-[#152C77] text-white text-[14px] font-[900] leading-tight px-3 active:scale-[0.99] disabled:opacity-40">
        🏠 Ya me voy
        <span class="block text-[11px] font-semibold text-[#C9D4F5]">Cuéntale a la IA qué hiciste</span>
      </button>
    </div>
    </template>

  </section>
</template>

<script setup>
import { ref, computed, nextTick, watch, onMounted, onUnmounted } from 'vue'
import api from '@/api/axios'

const props = defineProps({
  // Pide la ubicación del celular para la marca de salida (la misma de entrada y almuerzo)
  ubicacion: { type: Function, default: null },
  puedeAlmorzar: { type: Boolean, default: false },
})
const emit = defineEmits(['almuerzo', 'cerrada'])

const raiz = ref(null)
const lista = ref(null)
const mensajes = ref([])
const entrega = ref(null)
const texto = ref('')
const cargando = ref(false)
const enviando = ref(false)
const error = ref('')

const PASOS_ENTREGA = {
  TEMPRANA: { n: 1, texto: 'Una pregunta antes de empezar' },
  EXTRA_ENTREGA: { n: 1, texto: 'Una pregunta antes de empezar' },
  RELATO: { n: 1, texto: 'Cuéntame todo lo que hiciste hoy' },
  PERROS: { n: 2, texto: 'Los perros que debían irse' },
  SIGUIENTE: { n: 2, texto: 'Lo que debe saber el siguiente turno' },
  RUTINA: { n: 3, texto: 'Una última pregunta y terminas' },
}
const pasoEntrega = computed(() => PASOS_ENTREGA[entrega.value] || { n: 1, texto: '' })

// Sonido corto (y vibración en Android) cuando responde la IA, como en un chat normal
let audioCtx = null
function prepararSonido() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)()
    if (audioCtx.state === 'suspended') audioCtx.resume()
  } catch { audioCtx = null }
}
function sonar() {
  try { navigator.vibrate?.(60) } catch { /* sin vibración */ }
  if (!audioCtx) return
  const t = audioCtx.currentTime
  ;[[880, 0], [1320, 0.09]].forEach(([f, d]) => {
    const o = audioCtx.createOscillator()
    const g = audioCtx.createGain()
    o.type = 'sine'
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t + d)
    g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16)
    o.connect(g).connect(audioCtx.destination)
    o.start(t + d)
    o.stop(t + d + 0.18)
  })
}

const enEntrega = computed(() => ['TEMPRANA', 'EXTRA_ENTREGA', 'RELATO', 'PERROS', 'SIGUIENTE', 'RUTINA'].includes(entrega.value))
// La jornada está abierta: se puede escribir. Al entregar turno se cierra sola y el chat queda para leer
const abierta = ref(true)
const indiceSaludo = computed(() => mensajes.value.findIndex(m => m.tipo === 'SALUDO'))

function aplicar(data) {
  const antes = mensajes.value.length
  const ultimoAntes = mensajes.value[antes - 1]?.id
  mensajes.value = data?.mensajes || []
  entrega.value = data?.entrega || null
  const estabaAbierta = abierta.value
  abierta.value = data?.abierta !== false
  const nuevos = mensajes.value.filter(m => ultimoAntes == null || m.id > ultimoAntes)
  // Mensaje nuevo de la IA (no al abrir la app): que suene
  if (antes > 0 && nuevos.some(m => m.autor === 'IA')) sonar()
  // Si la IA marcó algo como hecho, que se actualice la lista de ideas
  if (nuevos.some(m => m.autor === 'IA' && /Marqué como hecho/.test(m.texto || ''))) cargarIdeas()
  // Entregó turno: la jornada quedó cerrada
  if (estabaAbierta && !abierta.value) emit('cerrada')
  if (nuevos.length) nextTick(() => { if (lista.value) lista.value.scrollTop = lista.value.scrollHeight })
}

// ── Ideas del día (dentro del saludo) ──
const ideas = ref(null)
const ocupadoIdeas = ref(false)
const hechasIdeas = computed(() => (ideas.value?.ideas || []).filter(i => i.hecha).length)
function horaCorta(f) {
  return f ? new Date(f).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : ''
}
async function cargarIdeas() {
  try { ideas.value = (await api.get('/jornada/ideas')).data } catch { /* el chat sigue sin la lista */ }
}
async function guardarIdea(url, body) {
  ocupadoIdeas.value = true
  error.value = ''
  try {
    ideas.value = (await api.post(url, body)).data
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo guardar'
  } finally {
    ocupadoIdeas.value = false
  }
}
function alternarIdea(i) {
  if (i.hecha) {
    if (i.seQuita) guardarIdea('/jornada/ideas/desmarcar', { tareaId: i.tareaId })
    return
  }
  guardarIdea('/jornada/ideas/marcar', { titulo: i.titulo })
}
function quitarIdea(o) {
  guardarIdea('/jornada/ideas/desmarcar', { tareaId: o.tareaId })
}

// "Ya me voy" como respuesta a la IA es lo mismo que el botón de abajo
function elegir(o) {
  if (o === 'Ya me voy') entregarTurno()
  else enviar(o)
}

// Al enviar, que se vea el "Escribiendo…"
watch(enviando, v => { if (v) nextTick(() => { if (lista.value) lista.value.scrollTop = lista.value.scrollHeight }) })

async function cargar() {
  cargando.value = true
  try {
    aplicar((await api.get('/jornada/chat')).data)
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo cargar la conversación'
  } finally {
    cargando.value = false
  }
}

async function llamar(fn) {
  prepararSonido()
  enviando.value = true
  error.value = ''
  try {
    aplicar((await fn()).data)
    return true
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo enviar. Intenta de nuevo.'
    return false
  } finally {
    enviando.value = false
    grabacionEnviada.value = false
  }
}

// La caja crece con el texto (las notas de voz suelen ser largas)
const filas = computed(() => {
  const t = texto.value || ''
  if (!t) return 1
  return Math.min(6, Math.max(t.split('\n').length, Math.ceil(t.length / 34)))
})
// El texto de la caja vino de una nota de voz (para marcarlo así al enviarlo)
const deVoz = ref(false)
watch(texto, v => { if (!v?.trim()) deVoz.value = false })

async function enviar(t, porVoz = false) {
  const limpio = (t || '').trim()
  if (!limpio || enviando.value) return
  const previo = texto.value
  const previoVoz = deVoz.value
  if (t === texto.value) { texto.value = ''; deVoz.value = false }
  const ok = await llamar(() => api.post('/jornada/chat', { texto: limpio, porVoz: porVoz ? 'true' : 'false' }))
  if (!ok && t === previo) { texto.value = previo; deVoz.value = previoVoz }
}

async function entregarTurno() {
  if (enviando.value) return
  prepararSonido()
  let u = null
  try { u = props.ubicacion ? await props.ubicacion() : null } catch { u = null }
  await llamar(() => api.post('/jornada/entrega', u ? { ubicacion: u } : {}))
  await nextTick()
  raiz.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Lo que escribe la IA sola (ej: al cumplir las horas) aparece sin recargar
let sondeo = null
async function refrescar() {
  if (document.hidden || enviando.value || grabando.value || !abierta.value) return
  try { aplicar((await api.get('/jornada/chat')).data) } catch { /* reintenta en el próximo ciclo */ }
}
function alVolver() { if (!document.hidden) refrescar() }

// ── Notas de voz ──
const puedeGrabar = typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
const grabando = ref(false)
const grabacionEnviada = ref(false)
const segundosGrabando = ref(0)
let grabador = null
let partes = []
let reloj = null
let cancelada = false

async function grabar() {
  error.value = ''
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const tipo = ['audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported?.(t)) || ''
    grabador = tipo ? new MediaRecorder(stream, { mimeType: tipo }) : new MediaRecorder(stream)
    partes = []
    cancelada = false
    grabador.ondataavailable = e => { if (e.data?.size) partes.push(e.data) }
    grabador.onstop = () => {
      stream.getTracks().forEach(t => t.stop())
      clearInterval(reloj)
      grabando.value = false
      if (!cancelada) subirNota()
    }
    grabador.start()
    grabando.value = true
    segundosGrabando.value = 0
    reloj = setInterval(() => {
      segundosGrabando.value++
      if (segundosGrabando.value >= 180) detenerYEnviar()
    }, 1000)
  } catch {
    error.value = 'No se pudo usar el micrófono. Revisa el permiso del navegador o escríbelo.'
  }
}

function detenerYEnviar() {
  if (grabador?.state === 'recording') grabador.stop()
}

function cancelarGrabacion() {
  cancelada = true
  if (grabador?.state === 'recording') grabador.stop()
}

async function subirNota() {
  if (!partes.length) return
  const tipo = grabador?.mimeType || partes[0].type || 'audio/webm'
  const ext = tipo.includes('mp4') ? 'mp4' : tipo.includes('ogg') ? 'ogg' : 'webm'
  const form = new FormData()
  form.append('audio', new Blob(partes, { type: tipo }), 'nota.' + ext)
  // Solo se pasa a texto: queda en la caja para que la persona lo revise antes de enviarlo
  grabacionEnviada.value = true
  enviando.value = true
  error.value = ''
  try {
    const { data } = await api.post('/jornada/chat/transcribir', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 90000 })
    const nuevo = (data?.texto || '').trim()
    if (nuevo) {
      texto.value = texto.value.trim() ? texto.value.trim() + ' ' + nuevo : nuevo
      deVoz.value = true
    }
  } catch (e) {
    error.value = e.response?.data?.message || 'No pude escuchar la nota de voz. Intenta de nuevo o escríbelo.'
  } finally {
    enviando.value = false
    grabacionEnviada.value = false
  }
}

onMounted(() => {
  cargar()
  cargarIdeas()
  sondeo = setInterval(refrescar, 60000)
  document.addEventListener('visibilitychange', alVolver)
})
onUnmounted(() => {
  clearInterval(reloj)
  clearInterval(sondeo)
  document.removeEventListener('visibilitychange', alVolver)
  cancelarGrabacion()
})
defineExpose({ cargar, entregarTurno })
</script>
