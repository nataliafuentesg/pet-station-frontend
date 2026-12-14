<template>
  <section class="bg-white rounded-[1.75rem] border border-[#E4E8F2] p-5 space-y-3">
    <div class="flex items-baseline justify-between gap-3">
      <h2 class="text-[15px] font-[900] text-[#1B2240]">Ideas para hoy</h2>
      <span class="text-[11px] font-semibold text-[#5B6280]">Sugeridas, no obligatorias</span>
    </div>

    <p v-if="cargando && !datos" class="text-[12px] text-[#5B6280]">Cargando…</p>
    <p v-else-if="datos && !datos.ideas.length && !datos.otras.length" class="text-[13px] text-[#5B6280] leading-relaxed">
      Hoy no hay ideas sugeridas para tu cargo. Lo que hagas, márcalo con "Hice otra cosa" o cuéntaselo a la IA.
    </p>

    <button v-for="(i, n) in datos?.ideas || []" :key="'i' + n" type="button" @click="alternar(i)" :disabled="ocupado"
      class="w-full flex items-center gap-3 min-h-[60px] px-4 py-2.5 rounded-2xl border text-left transition-colors active:scale-[0.99] disabled:opacity-60"
      :class="i.hecha ? 'bg-[#EEF8F2] border-[#BFE3CF]' : 'bg-white border-[#E4E8F2]'">
      <span class="w-7 h-7 shrink-0 rounded-lg flex items-center justify-center"
        :class="i.hecha ? 'bg-[#1E9E61]' : 'bg-white border-2 border-[#C3CBE0]'">
        <svg v-if="i.hecha" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
      </span>
      <span class="flex-1 min-w-0">
        <span class="block text-[14px] font-bold leading-snug" :class="i.hecha ? 'text-[#16774A]' : 'text-[#1B2240]'">{{ i.titulo }}</span>
        <span class="block text-[12px] text-[#5B6280]">{{ i.hecha ? 'Hecho a las ' + hora(i.hecha) : (i.hora || 'Cuando puedas') }}</span>
      </span>
    </button>

    <template v-if="datos?.otras?.length">
      <p class="text-[11px] font-bold uppercase tracking-widest text-[#5B6280] pt-1">También hiciste</p>
      <div v-for="o in datos.otras" :key="o.tareaId" class="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#EEF8F2] border border-[#BFE3CF]">
        <span class="flex-1 min-w-0">
          <span class="block text-[14px] font-bold text-[#16774A] break-words">{{ o.titulo }}</span>
          <span class="block text-[12px] text-[#5B6280]">{{ hora(o.hecha) }}</span>
        </span>
        <button v-if="o.seQuita" type="button" @click="quitar(o)" :disabled="ocupado" aria-label="Quitar"
          class="w-9 h-9 shrink-0 rounded-xl text-[#5B6280] active:bg-[#E8EDFA] flex items-center justify-center disabled:opacity-40">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </template>

    <form v-if="escribiendo" @submit.prevent="otraCosa" class="flex gap-2">
      <label for="otra-cosa" class="sr-only">¿Qué hiciste?</label>
      <input id="otra-cosa" ref="campo" v-model="otra" maxlength="300" placeholder="¿Qué hiciste?"
        class="flex-1 min-w-0 min-h-[48px] bg-[#F4F6FB] border border-[#D5DBEA] rounded-2xl px-4 text-base font-semibold text-[#1B2240] outline-none focus:border-[#152C77] placeholder:text-[#8A90A8]" />
      <button type="submit" :disabled="!otra.trim() || ocupado"
        class="min-h-[48px] px-4 rounded-2xl bg-[#152C77] text-white text-[13px] font-bold disabled:opacity-40">Listo</button>
    </form>
    <button v-else type="button" @click="abrirOtra"
      class="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-[#C3CBE0] text-[13px] font-bold text-[#152C77] active:bg-[#E8EDFA]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      Hice otra cosa
    </button>
    <p v-if="error" class="text-[12px] font-bold text-red-700">{{ error }}</p>
  </section>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import api from '@/api/axios'

const emit = defineEmits(['cambio'])

const datos = ref(null)
const cargando = ref(false)
const ocupado = ref(false)
const error = ref('')
const escribiendo = ref(false)
const otra = ref('')
const campo = ref(null)

function hora(f) {
  if (!f) return ''
  return new Date(f).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
}

async function cargar() {
  cargando.value = true
  try {
    datos.value = (await api.get('/jornada/ideas')).data
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudieron cargar las ideas'
  } finally {
    cargando.value = false
  }
}

async function enviar(url, body) {
  ocupado.value = true
  error.value = ''
  try {
    datos.value = (await api.post(url, body)).data
    emit('cambio')
    return true
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo guardar'
    return false
  } finally {
    ocupado.value = false
  }
}

function alternar(i) {
  if (i.hecha) {
    if (i.seQuita) enviar('/jornada/ideas/desmarcar', { tareaId: i.tareaId })
    return
  }
  enviar('/jornada/ideas/marcar', { titulo: i.titulo })
}

function quitar(o) {
  enviar('/jornada/ideas/desmarcar', { tareaId: o.tareaId })
}

async function abrirOtra() {
  escribiendo.value = true
  await nextTick()
  campo.value?.focus()
}

async function otraCosa() {
  if (await enviar('/jornada/ideas/marcar', { titulo: otra.value.trim() })) {
    otra.value = ''
    escribiendo.value = false
  }
}

onMounted(cargar)
defineExpose({ cargar })
</script>
