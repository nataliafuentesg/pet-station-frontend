<template>
  <div class="space-y-4">
    <div class="grid grid-cols-2 gap-2">
      <button v-for="e in ESPECIES" :key="e.id" type="button" @click="modelValue.especie = e.id"
        class="py-3 rounded-2xl font-black uppercase tracking-widest text-[11px] border transition-colors"
        :class="(modelValue.especie || 'PERRO') === e.id ? 'bg-white text-black border-white' : 'bg-white border-[#E4E8F2] text-[#4A5170]'">
        {{ e.label }}
      </button>
    </div>

    <div class="grid grid-cols-3 gap-2">
      <button v-for="t in TIPOS" :key="t.id" type="button" @click="modelValue.tipo = t.id"
        class="py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] border transition-colors"
        :class="modelValue.tipo === t.id ? 'bg-blue-500 border-blue-500 text-white' : 'bg-white border-[#E4E8F2] text-[#4A5170]'">
        {{ t.label }}
      </button>
    </div>

    <div v-if="modelValue.tipo === 'HOTEL'" class="space-y-2">
      <p class="text-[10px] font-black uppercase tracking-widest text-[#5B6280]">¿Cuántas noches se queda?</p>
      <div class="flex items-center gap-3">
        <button type="button" @click="noches = Math.max(1, (noches || 1) - 1)"
          class="w-12 h-12 rounded-2xl bg-[#F4F6FB] text-2xl font-black active:scale-95">−</button>
        <p class="flex-1 text-center">
          <span class="text-3xl font-[1000] tabular-nums">{{ noches || '—' }}</span>
          <span class="block text-[10px] text-[#5B6280]">{{ noches ? 'sale el ' + fechaCorta(modelValue.salidaEsperada) : 'sin definir' }}</span>
        </p>
        <button type="button" @click="noches = (noches || 0) + 1"
          class="w-12 h-12 rounded-2xl bg-[#F4F6FB] text-2xl font-black active:scale-95">+</button>
      </div>
    </div>

    <!-- Comida: solo al corregir, opcional -->
    <details v-if="conComida && modelValue.tipo !== 'BANO'" class="space-y-2" :open="!!modelValue.comidaCantidad">
      <summary class="text-[10px] font-black uppercase tracking-widest text-[#5B6280] cursor-pointer">🍖 Comida que trajo (opcional)</summary>
      <div class="grid grid-cols-2 gap-2 pt-2">
        <button v-for="u in UNIDADES" :key="u.id" type="button" @click="modelValue.comidaUnidad = u.id"
          class="py-2 rounded-xl font-black uppercase tracking-widest text-[9px] border transition-colors"
          :class="unidad === u.id ? 'bg-amber-500 border-amber-500 text-black' : 'bg-white border-[#E4E8F2] text-[#4A5170]'">
          {{ u.label }}
        </button>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label class="space-y-1">
          <span class="text-[9px] font-bold text-[#5B6280]">{{ unidad === 'GRAMOS' ? 'Gramos en total' : 'Porciones en total' }}</span>
          <input v-model="modelValue.comidaCantidad" inputmode="decimal"
            class="w-full bg-[#F4F6FB] border border-[#E4E8F2] rounded-2xl px-4 py-3 text-base font-bold outline-none focus:border-amber-500" />
        </label>
        <label class="space-y-1">
          <span class="text-[9px] font-bold text-[#5B6280]">Come al día</span>
          <input v-model="modelValue.comidaPorDia" inputmode="decimal"
            class="w-full bg-[#F4F6FB] border border-[#E4E8F2] rounded-2xl px-4 py-3 text-base font-bold outline-none focus:border-amber-500" />
        </label>
      </div>
      <p v-if="calculo" class="text-[12px] font-bold" :class="calculo.alcanza ? 'text-green-700' : 'text-red-700'">{{ calculo.texto }}</p>
    </details>
  </div>
</template>

<script>
const TIPO = { DIA: 'Pasa día', HOTEL: 'Hotel', BANO: 'Baño' }
const fecha = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : 'sin fecha'
const comida = d => d.comidaCantidad === '' || d.comidaCantidad == null ? 'sin anotar'
  : `${d.comidaCantidad} ${d.comidaUnidad === 'GRAMOS' ? 'g' : 'porciones'}, ${d.comidaPorDia || '?'} al día`

/** Pregunta antes de guardar la ficha, mostrando qué cambia, para no guardar algo por error. */
export function confirmarCambios(antes, despues) {
  const c = []
  if (antes.perro !== despues.perro.trim()) c.push(`Nombre: ${antes.perro} → ${despues.perro.trim()}`)
  if (antes.especie !== despues.especie) c.push(`Especie: ${despues.especie === 'GATO' ? 'Gato' : 'Perro'}`)
  if (antes.tipo !== despues.tipo) c.push(`Tipo: ${TIPO[antes.tipo] || antes.tipo} → ${TIPO[despues.tipo] || despues.tipo}`)
  if ((antes.salidaEsperada || '') !== (despues.salidaEsperada || '')) c.push(`Sale: ${fecha(antes.salidaEsperada)} → ${fecha(despues.salidaEsperada)}`)
  if (comida(antes) !== comida(despues)) c.push(`Comida: ${comida(antes)} → ${comida(despues)}`)
  if (!c.length) return confirm('No cambiaste nada. ¿Guardar de todas formas?')
  return confirm(`¿Seguro que quieres guardar estos cambios de ${antes.perro}?\n\n${c.join('\n')}`)
}
</script>

<script setup>
import { computed } from 'vue'

// Edita en sitio el objeto que recibe (especie, tipo, salidaEsperada y, si conComida, la comida)
const props = defineProps({
  modelValue: { type: Object, required: true },
  conComida: { type: Boolean, default: false },
  diasTranscurridos: { type: Number, default: 0 },
  // Fecha de entrada (ISO) al corregir una mascota que ya está adentro; las noches se cuentan desde ahí
  entrada: { type: String, default: null },
})

const ESPECIES = [{ id: 'PERRO', label: '🐕 Perro' }, { id: 'GATO', label: '🐈 Gato' }]
const TIPOS = [{ id: 'DIA', label: '☀️ Pasa día' }, { id: 'HOTEL', label: '🌙 Hotel' }, { id: 'BANO', label: '🛁 Baño' }]
const UNIDADES = [{ id: 'PORCIONES', label: 'Porciones' }, { id: 'GRAMOS', label: 'Gramos' }]

const unidad = computed(() => props.modelValue.comidaUnidad || 'PORCIONES')

function fechaLocal(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const base = () => {
  const d = props.entrada ? new Date(props.entrada) : new Date()
  d.setHours(12, 0, 0, 0)
  return d
}

const noches = computed({
  get() {
    const f = props.modelValue.salidaEsperada
    if (!f) return null
    return Math.max(1, Math.round((new Date(f + 'T12:00:00') - base()) / 86400000))
  },
  set(n) {
    const d = base()
    d.setDate(d.getDate() + n)
    props.modelValue.salidaEsperada = fechaLocal(d)
  },
})

function fechaCorta(f) {
  return f ? new Date(f + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }) : ''
}

const num = v => {
  const n = parseFloat(String(v ?? '').replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}

const calculo = computed(() => {
  const cant = num(props.modelValue.comidaCantidad)
  const porDia = num(props.modelValue.comidaPorDia)
  if (!cant || !porDia) return null
  const dias = Math.max(0, cant / porDia - props.diasTranscurridos)
  const diasTxt = dias < 1 ? 'menos de un día' : `${Math.floor(dias * 10) / 10} días`
  const salida = props.modelValue.tipo === 'HOTEL' && props.modelValue.salidaEsperada
  if (!salida) return { alcanza: dias >= 1, texto: `Alcanza para ${diasTxt}` }
  const hoy = new Date(); hoy.setHours(12, 0, 0, 0)
  const restantes = Math.round((new Date(salida + 'T12:00:00') - hoy) / 86400000)
  return dias >= restantes
    ? { alcanza: true, texto: `Alcanza para ${diasTxt}: suficiente hasta la salida` }
    : { alcanza: false, texto: `⚠️ Alcanza para ${diasTxt} y faltan ${restantes} noche(s): avisarle al dueño` }
})
</script>
