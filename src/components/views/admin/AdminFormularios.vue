<script setup>
import { ref, onMounted, computed, reactive, watch } from 'vue'
import QRCode from 'qrcode'
import api from '@/api/axios'
import CampoArchivo from '@/components/views/formularios/CampoArchivo.vue'

const TIPOS = {
  PELUQUERIA: { etiqueta: '✂️ Pelu', clase: 'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300' },
  GUARDERIA: { etiqueta: '🏡 Guard', clase: 'bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300' },
  VACUNACION: { etiqueta: '💉 Vacuna', clase: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
  HOSPITALIZACION: { etiqueta: '🏥 Hosp', clase: 'bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300' },
  MEDICACION: { etiqueta: '💊 Medic', clase: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
  CONSENTIMIENTO: { etiqueta: '🩺 Cirugía', clase: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' },
  EUTANASIA: { etiqueta: '🕊️ Eutan', clase: 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-200' },
  DECLINACION: { etiqueta: '🚫 Declin', clase: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300' },
  ANESTESIA: { etiqueta: '😴 Anest', clase: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' },
  MUESTRAS: { etiqueta: '🧪 Muestras', clase: 'bg-teal-100 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300' },
  COSTOS: { etiqueta: '🧾 Costos', clase: 'bg-lime-100 text-lime-700 dark:bg-lime-500/10 dark:text-lime-300' },
  RADIOGRAFIA: { etiqueta: '🩻 RX', clase: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300' },
}
const CLINICOS = [
  { valor: 'HOSPITALIZACION', nombre: 'Hospitalización' },
  { valor: 'MEDICACION', nombre: 'Medicación' },
  { valor: 'CONSENTIMIENTO', nombre: 'Cirugía y procedimientos (general)' },
  { valor: 'ANESTESIA', nombre: 'Sedación y anestesia' },
  { valor: 'MUESTRAS', nombre: 'Toma de muestras' },
  { valor: 'RADIOGRAFIA', nombre: 'Toma de radiografías (RX)' },
  { valor: 'COSTOS', nombre: 'Autorización de costos (la llenas tú primero)' },
  { valor: 'EUTANASIA', nombre: 'Eutanasia' },
  { valor: 'DECLINACION', nombre: 'Declinación de tratamiento / alta voluntaria' },
]

const formularios = ref([])
const cargando = ref(true)
const filtroTipo = ref('')
const periodo = ref('HOY') // PENDIENTES | HOY | TODOS
const busqueda = ref('')
const seleccionado = ref(null)
const modalRevision = ref(null)
const enviandoRevision = ref(false)
// Nada marcado de entrada: lo que quede en el PDF debe ser lo que alguien revisó
const revisionVacia = () => ({
  ojos: '', orejas: '', boca: '', piel: '', pulpejos: '', zonaPerianal: '',
  desenrede: '', ectoparasitos: '', valorServicio: '', pesoKg: '', observacionesIngreso: ''
})
const revision = reactive(revisionVacia())
const empleadoRevision = ref('')
// En vacunación solo se anota peso, valor y quién recibe: el examen lo lleva el portal de la clínica
const revisionSimple = computed(() => modalRevision.value?.tipo === 'VACUNACION')
const revisionCompleta = computed(() =>
  (revisionSimple.value ||
    ['ojos', 'orejas', 'boca', 'piel', 'pulpejos', 'zonaPerianal', 'desenrede', 'ectoparasitos'].every(c => revision[c])) &&
  !!empleadoRevision.value.trim()
)

// Lo que indica el veterinario en cada formato; el tutor lo ve antes de firmar
const DETALLE = {
  HOSPITALIZACION: [
    { clave: 'motivo', label: 'Motivo de la hospitalización *', obligatorio: true },
    { clave: 'presupuesto', label: 'Presupuesto estimado *', obligatorio: true, ejemplo: 'Ej: $1.200.000 por 3 días' },
    { clave: 'abono', label: 'Abono al ingreso *', obligatorio: true, ejemplo: 'Ej: $600.000' },
    { clave: 'horarioReportes', label: 'Horario de reportes', ejemplo: 'Ej: 9:30 a. m. y 5 p. m. por WhatsApp' },
  ],
  ANESTESIA: [
    { clave: 'procedimiento', label: 'Procedimiento *', obligatorio: true, ejemplo: 'Ej: profilaxis dental, castración' },
  ],
  MUESTRAS: [
    { clave: 'examenes', label: 'Exámenes a tomar *', obligatorio: true, ejemplo: 'Ej: hemograma, química sanguínea, parcial de orina' },
  ],
  RADIOGRAFIA: [
    { clave: 'estudio', label: 'Radiografías a tomar *', obligatorio: true, ejemplo: 'Ej: tórax, dos proyecciones' },
  ],
  // General: autoriza los medicamentos que el veterinario considere, sin listarlos uno por uno
  MEDICACION: [
    { clave: 'motivo', label: 'Motivo del tratamiento', ejemplo: 'Opcional. Ej: otitis, posoperatorio' },
  ],
}

// El tutor llena su cédula y los datos de la mascota al abrir el link; aquí solo lo necesario para mandárselo
const nuevoVacio = () => ({
  tipo: 'COSTOS', nombreCliente: '', telefono: '', email: '', nombreMascota: '',
  historiaClinica: '', tratamientoRechazado: '', detalle: {}, items: [{ concepto: '', valor: '' }], presupuesto: null
})
const modalNuevo = ref(false)
const nuevo = reactive(nuevoVacio())
const creando = ref(false)
const errorNuevo = ref('')
const linkGenerado = ref(null)
const existenteServidor = ref(null)
const ultimos10 = t => (t || '').replace(/\D/g, '').slice(-10)
// Para no mandarle varios links del mismo formato a la misma persona
watch(() => [nuevo.tipo, ultimos10(nuevo.telefono)], () => { existenteServidor.value = null })
const linkAbiertoIgual = computed(() => {
  if (existenteServidor.value) return existenteServidor.value
  const cel = ultimos10(nuevo.telefono)
  if (cel.length < 10) return null
  const f = formularios.value.find(f => f.tipo === nuevo.tipo && f.estado === 'PENDIENTE_TUTOR' &&
    !linkVencido(f) && ultimos10(f.telefono) === cel)
  return f && { id: f.id, nombreCliente: f.nombreCliente, nombreMascota: f.nombreMascota, creado: f.timestamp, expira: f.tokenExpira, abierto: f.linkAbiertoEn, telefono: f.telefono }
})
const nuevoValido = computed(() =>
  nuevo.telefono.replace(/\D/g, '').length >= 10 &&
  (nuevo.tipo !== 'DECLINACION' || nuevo.tratamientoRechazado.trim()) &&
  (DETALLE[nuevo.tipo] || []).every(d => !d.obligatorio || nuevo.detalle[d.clave]?.trim()) &&
  (nuevo.tipo !== 'COSTOS' || (itemsCosto.value.length > 0 || nuevo.presupuesto) && itemsCosto.value.length === nuevo.items.filter(i => i.concepto.trim() || i.valor !== '').length)
)
// Solo los renglones completos; uno a medio llenar bloquea el botón para que no se pierda
const itemsCosto = computed(() => nuevo.items
  .filter(i => i.concepto.trim() && i.valor !== '' && Number(i.valor) >= 0)
  .map(i => ({ concepto: i.concepto.trim(), valor: Math.round(Number(i.valor)) })))
const totalCosto = computed(() => itemsCosto.value.reduce((t, i) => t + i.valor, 0))
const pesos = v => '$' + Number(v || 0).toLocaleString('es-CO')

const modalVeterinario = ref(null)
const firmaVet = reactive({ nombre: '', matricula: '' })
const CLAVE_VETERINARIO = 'admin_veterinario'
// Lo que el tutor no llenó en el link general lo completa el veterinario al firmar
const datosVet = reactive({ historiaClinica: '', detalle: {}, tratamientoRechazado: '', items: [] })
const faltaVet = computed(() => {
  const f = modalVeterinario.value
  if (!f) return {}
  return {
    historiaClinica: !f.historiaClinica,
    detalle: !!DETALLE[f.tipo] && !f.detalleClinico,
    tratamientoRechazado: f.tipo === 'DECLINACION' && !f.tratamientoRechazado,
    items: f.tipo === 'COSTOS' && !f.itemsCostoJson,
  }
})
const itemsVet = computed(() => datosVet.items
  .filter(i => i.concepto.trim() && i.valor !== '' && Number(i.valor) >= 0)
  .map(i => ({ concepto: i.concepto.trim(), valor: Math.round(Number(i.valor)) })))
const datosVetCompletos = computed(() => {
  const falta = faltaVet.value
  const tipo = modalVeterinario.value?.tipo
  return (!falta.detalle || !Object.values(datosVet.detalle).some(v => v?.trim()) || DETALLE[tipo].every(d => !d.obligatorio || datosVet.detalle[d.clave]?.trim())) &&
    (!falta.tratamientoRechazado || datosVet.tratamientoRechazado.trim()) &&
    (!falta.items || itemsVet.value.length > 0 && itemsVet.value.length === datosVet.items.filter(i => i.concepto.trim() || i.valor !== '').length)
})
const firmandoVet = ref(false)
const errorVet = ref('')

onMounted(cargar)

async function cargar() {
  cargando.value = true
  try {
    // Se traen todos y se filtra aquí: los chips cambian al instante y muestran cuántos hay de cada área
    const { data } = await api.get('/admin/formularios')
    formularios.value = data
  } finally {
    cargando.value = false
  }
}

const AREAS = [
  { valor: 'PELUQUERIA', nombre: '✂️ Peluquería' },
  { valor: 'GUARDERIA', nombre: '🏡 Guardería' },
  { valor: 'VACUNACION', nombre: '💉 Vacunación' },
  { valor: 'HOSPITALIZACION', nombre: '🏥 Hospitalización' },
  { valor: 'MEDICACION', nombre: '💊 Medicación' },
  { valor: 'CONSENTIMIENTO', nombre: '🩺 Cirugía' },
  { valor: 'ANESTESIA', nombre: '😴 Anestesia' },
  { valor: 'MUESTRAS', nombre: '🧪 Muestras' },
  { valor: 'RADIOGRAFIA', nombre: '🩻 RX' },
  { valor: 'COSTOS', nombre: '🧾 Costos' },
  { valor: 'EUTANASIA', nombre: '🕊️ Eutanasia' },
  { valor: 'DECLINACION', nombre: '🚫 Declinación' },
]

// Peluquería, guardería y vacunación entran cuando se hace la revisión, no cuando se firma el formato.
// Los clínicos (con estado) están pendientes mientras falte alguna firma.
const pendiente = f => f.estado ? f.estado !== 'COMPLETO' : !f.revisionCompletada && !f.noVinoEn
const porRevisar = computed(() => formularios.value.filter(pendiente))

// Día en Colombia: el de la revisión si ya entró; si no, el de la firma o el de creación del link
const diaBogota = ts => new Date(ts).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
const delPeriodo = computed(() => {
  if (periodo.value === 'TODOS') return formularios.value
  if (periodo.value === 'PENDIENTES') return porRevisar.value
  const hoy = diaBogota(Date.now())
  return formularios.value.filter(f => diaBogota(f.revisionTimestamp || f.firmadoEn || f.timestamp) === hoy)
})
const cuantos = computed(() => {
  const c = {}
  for (const f of delPeriodo.value) c[f.tipo] = (c[f.tipo] || 0) + 1
  return c
})

const lista = computed(() => {
  const q = busqueda.value.toLowerCase()
  const delArea = filtroTipo.value ? delPeriodo.value.filter(f => f.tipo === filtroTipo.value) : delPeriodo.value
  if (!q) return delArea
  return delArea.filter(f =>
    f.radicado?.toLowerCase().includes(q) ||
    f.nombreCliente?.toLowerCase().includes(q) ||
    f.cedula?.includes(q) ||
    f.nombreMascota?.toLowerCase().includes(q) ||
    f.telefono?.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '-')
  )
})

async function descargarPdf(f, original = false) {
  try {
    const resp = await api.get(`/admin/formularios/${f.id}/pdf`, {
      responseType: 'blob',
      params: original ? { version: 'original' } : undefined
    })
    const url = URL.createObjectURL(resp.data)
    const a = document.createElement('a')
    a.href = url
    a.download = `${f.radicado || `${f.tipo.toLowerCase()}_${f.id}`}${original ? '_original' : ''}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    alert('Error descargando PDF')
  }
}

// La pestaña se abre antes de pedir el archivo: después de esperar, Safari la bloquearía
async function verAdjunto(f, cual) {
  const ventana = window.open('', '_blank')
  if (ventana) {
    ventana.document.title = 'Cargando…'
    ventana.document.body.innerHTML = '<p style="font-family:sans-serif;color:#64748b;text-align:center;margin-top:40vh">Cargando…</p>'
  }
  try {
    const resp = await api.get(`/admin/formularios/${f.id}/adjunto/${cual}`, { responseType: 'blob' })
    const url = URL.createObjectURL(resp.data)
    if (ventana) ventana.location = url
    else window.location = url
  } catch {
    ventana?.close()
    alert('No se pudo abrir el archivo')
  }
}

const evidencias = ref({})

const NOMBRE_EVENTO = {
  LINK_CREADO: 'Link creado',
  LINK_ABIERTO: 'El tutor abrió el link',
  CODIGO_VERIFICADO: 'Código verificado',
  TERMINOS_ACEPTADOS: 'Términos aceptados',
  CORREO_CONFIRMADO: 'Correo confirmado en pantalla',
  FIRMA_TUTOR: 'Firma del tutor',
  FIRMA_VETERINARIO: 'Firma del veterinario',
  PDF_ORIGINAL: 'PDF original guardado',
  REVISION_INGRESO: 'Revisión de ingreso',
  COPIA_ENVIADA: 'Copia enviada por correo',
  COPIA_FALLIDA: 'No se pudo enviar la copia'
}

async function alternarEvidencia(f) {
  if (evidencias.value[f.id]) {
    delete evidencias.value[f.id]
    return
  }
  try {
    const { data } = await api.get(`/admin/formularios/${f.id}/evidencia`)
    evidencias.value[f.id] = data
  } catch (e) {
    alert('No se pudo cargar el historial')
  }
}

function abrirNuevo() {
  Object.assign(nuevo, nuevoVacio())
  errorNuevo.value = ''
  existenteServidor.value = null
  modalNuevo.value = true
}

async function mostrarLink(data, f) {
  const url = `${window.location.origin}/formularios/firmar#${data.token}`
  linkGenerado.value = {
    url,
    tipo: data.tipo,
    expira: data.expira,
    nombre: f.nombreCliente,
    telefono: f.telefono,
    qr: await QRCode.toDataURL(url, { width: 260, margin: 1 })
  }
}

async function crearFormato(forzar = false) {
  creando.value = true
  errorNuevo.value = ''
  try {
    const detalle = Object.fromEntries((DETALLE[nuevo.tipo] || []).map(d => [d.clave, nuevo.detalle[d.clave] || '']))
    const items = nuevo.tipo === 'COSTOS' ? itemsCosto.value : null
    const { data } = await api.post('/admin/formularios/clinicos', { ...nuevo, presupuesto: undefined, presupuestoImagen: nuevo.presupuesto?.dataUrl || null, detalle, items }, { params: forzar ? { forzar: true } : undefined })
    modalNuevo.value = false
    await mostrarLink(data, nuevo)
    await cargar()
  } catch (e) {
    if (e.response?.status === 409 && e.response.data?.existente) {
      existenteServidor.value = { ...e.response.data.existente, telefono: nuevo.telefono }
      return
    }
    errorNuevo.value = e.response?.data?.message || e.response?.data?.error || 'No se pudo crear el formato'
  } finally {
    creando.value = false
  }
}

async function verLink(f) {
  try {
    const { data } = await api.post(`/admin/formularios/${f.id}/link`)
    modalNuevo.value = false
    await mostrarLink(data, f)
  } catch (e) {
    if (e.response?.status === 409) {
      if (confirm('Este link se creó antes de que el panel los guardara, así que no se puede volver a ver. ¿Generar uno nuevo? El anterior dejará de servir.')) {
        await generarOtroLink(f, true)
      }
      return
    }
    alert(e.response?.data?.error || 'No se pudo abrir el link')
  }
}

async function generarOtroLink(f, confirmado = false) {
  if (!confirmado && !linkVencido(f) && !confirm('El link que ya se mandó dejará de servir. ¿Generar uno nuevo?')) return
  try {
    const { data } = await api.post(`/admin/formularios/${f.id}/nuevo-link`)
    await mostrarLink(data, f)
    await cargar()
  } catch (e) {
    alert(e.response?.data?.error || 'No se pudo generar el link')
  }
}

function copiarLinkGenerado() {
  navigator.clipboard?.writeText(linkGenerado.value.url)
    .then(() => alert('Link copiado'))
    .catch(() => alert(linkGenerado.value.url))
}

// El mensaje no dice qué documento es: WhatsApp lo muestra en notificaciones y en pantalla bloqueada
function whatsappLink(l) {
  const numero = l.telefono.replace(/\D/g, '').replace(/^(?!57)/, '57')
  const texto = `Hola${l.nombre ? ` ${l.nombre}` : ''}, te escribimos de Pet Station. Te enviamos un documento para leer y firmar: ${l.url}\nPara abrirlo te llegará un código a este WhatsApp.`
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}

function linkVencido(f) {
  return f.tokenExpira && new Date(f.tokenExpira) < new Date()
}

function abrirFirmaVeterinario(f) {
  let guardado = {}
  try { guardado = JSON.parse(localStorage.getItem(CLAVE_VETERINARIO) || '{}') } catch { /* sin datos guardados */ }
  Object.assign(firmaVet, { nombre: guardado.nombre || '', matricula: guardado.matricula || '' })
  Object.assign(datosVet, { historiaClinica: '', detalle: {}, tratamientoRechazado: '', items: [{ concepto: '', valor: '' }] })
  errorVet.value = ''
  modalVeterinario.value = f
}

async function firmarVeterinario() {
  firmandoVet.value = true
  errorVet.value = ''
  try {
    const tipo = modalVeterinario.value.tipo
    const datos = {
      historiaClinica: datosVet.historiaClinica.trim() || null,
      detalle: faltaVet.value.detalle ? Object.fromEntries(DETALLE[tipo].map(d => [d.clave, datosVet.detalle[d.clave] || ''])) : null,
      tratamientoRechazado: datosVet.tratamientoRechazado.trim() || null,
      items: faltaVet.value.items ? itemsVet.value : null,
    }
    const veterinario = { nombre: firmaVet.nombre.trim(), matricula: firmaVet.matricula.trim() }
    await api.patch(`/admin/formularios/${modalVeterinario.value.id}/firma-veterinario`, { ...veterinario, firmaBase64: null, datos })
    try { localStorage.setItem(CLAVE_VETERINARIO, JSON.stringify(veterinario)) } catch { /* no se pudo recordar */ }
    modalVeterinario.value = null
    await cargar()
  } catch (e) {
    errorVet.value = e.response?.data?.message || e.response?.data?.error || 'No se pudo guardar la revisión'
  } finally {
    firmandoVet.value = false
  }
}

// Dirección de cada formato clínico en el link general
const SLUG = { CONSENTIMIENTO: 'cirugia', RADIOGRAFIA: 'radiografias' }
// Respuesta que el veterinario debe ver: un No en reanimación o sedación, o un Sí en gestación
const respuestaAlerta = linea => /en gestación/.test(linea) ? /: Sí$/.test(linea) : /: No( autorizo)?$/.test(linea)

function copiarLink(tipo) {
  if (!tipo) return
  // Costos no tiene link general: primero se pone el presupuesto
  if (tipo === 'COSTOS') return abrirNuevo()
  const base = window.location.origin
  const path = `/formularios/${SLUG[tipo] || tipo.toLowerCase()}`
  navigator.clipboard?.writeText(base + path)
    .then(() => alert('Link copiado al portapapeles'))
    .catch(() => alert(base + path))
}

function formatFecha(ts) {
  return new Date(ts).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })
}

const PREGUNTAS_VACUNA = {
  enfermaRecientemente: '¿Enfermo(a) en los últimos días?',
  medicamentos: '¿Toma medicamentos?',
  reaccionesPrevias: '¿Reacciones a vacunas antes?',
  gestacion: '¿En gestación o lactando?',
}

function checklist(f) {
  try { return JSON.parse(f.checklistJson || '{}') } catch { return {} }
}

function abrirRevision(f) {
  modalRevision.value = f
  Object.assign(revision, revisionVacia())
  empleadoRevision.value = ''
}

// Quien llenó el formato pero nunca llegó: sale de "Por revisar" y el formato se conserva
async function marcarNoVino(f) {
  if (!confirm(`¿Seguro que ${f.nombreMascota || 'esta mascota'} no vino? Sale de lo pendiente; si llega después, igual se puede revisar.`)) return
  let quien = null
  try { quien = JSON.parse(localStorage.getItem('ps_session'))?.tutor?.nombre || null } catch { /* sin sesión guardada */ }
  try {
    await api.post(`/admin/formularios/${f.id}/no-vino`, { quien })
    await cargar()
  } catch (e) {
    alert(e.response?.data?.message || 'No se pudo marcar')
  }
}

async function guardarRevision() {
  if (!modalRevision.value) return
  enviandoRevision.value = true
  try {
    await api.patch(`/admin/formularios/${modalRevision.value.id}/revision`, {
      revisionJson: JSON.stringify(revision),
      empleado: empleadoRevision.value
    })
    await cargar()
    modalRevision.value = null
  } finally {
    enviandoRevision.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Formularios digitales</p>
        <h1 class="text-2xl font-[1000] uppercase italic text-slate-800 dark:text-white">Formularios</h1>
      </div>
      <div class="flex flex-wrap gap-2">
        <select @change="e => { copiarLink(e.target.value); e.target.value = '' }" aria-label="Copiar link de un formato clínico"
          class="px-4 py-2 text-[9px] font-black uppercase tracking-widest bg-[#152C77] text-white rounded-xl hover:bg-[#DE1F27] transition-colors cursor-pointer">
          <option value="">📋 Link formato clínico</option>
          <option v-for="t in CLINICOS" :key="t.valor" :value="t.valor">{{ t.nombre }}</option>
        </select>
        <button @click="copiarLink('PELUQUERIA')"
          class="px-4 py-2 text-[9px] font-black uppercase tracking-widest bg-[#152C77]/10 text-[#152C77] dark:text-blue-300 rounded-xl hover:bg-[#152C77]/20 transition-colors">
          📋 Link Peluquería
        </button>
        <button @click="copiarLink('GUARDERIA')"
          class="px-4 py-2 text-[9px] font-black uppercase tracking-widest bg-[#152C77]/10 text-[#152C77] dark:text-blue-300 rounded-xl hover:bg-[#152C77]/20 transition-colors">
          📋 Link Guardería
        </button>
        <button @click="copiarLink('VACUNACION')"
          class="px-4 py-2 text-[9px] font-black uppercase tracking-widest bg-[#152C77]/10 text-[#152C77] dark:text-blue-300 rounded-xl hover:bg-[#152C77]/20 transition-colors">
          📋 Link Vacunación
        </button>
      </div>
    </div>

    <!-- Filtros -->
    <div class="space-y-3">
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="flex p-1 bg-slate-100 dark:bg-white/5 rounded-xl shrink-0">
          <button v-for="p in [{ valor: 'PENDIENTES', nombre: `⏳ Por revisar · ${porRevisar.length}` }, { valor: 'HOY', nombre: 'Hoy' }, { valor: 'TODOS', nombre: 'Historial' }]" :key="p.valor"
            @click="periodo = p.valor"
            :class="['flex-1 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-colors',
              periodo === p.valor ? 'bg-white dark:bg-white/15 text-[#152C77] dark:text-white shadow-sm' : 'text-slate-400']">
            {{ p.nombre }}
          </button>
        </div>
        <input v-model="busqueda" type="text" placeholder="Buscar por radicado, nombre, cédula o mascota..."
          class="flex-1 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#152C77] dark:text-white" />
      </div>
      <div class="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        <button @click="filtroTipo = ''"
          :class="['shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors',
            !filtroTipo ? 'bg-[#152C77] border-[#152C77] text-white' : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300']">
          Todas · {{ delPeriodo.length }}
        </button>
        <button v-for="a in AREAS" :key="a.valor" @click="filtroTipo = filtroTipo === a.valor ? '' : a.valor"
          :class="['shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors whitespace-nowrap',
            filtroTipo === a.valor ? 'bg-[#152C77] border-[#152C77] text-white'
              : cuantos[a.valor] ? 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-200' : 'border-slate-100 dark:border-white/5 text-slate-300 dark:text-slate-500']">
          {{ a.nombre }} · {{ cuantos[a.valor] || 0 }}
        </button>
      </div>
    </div>

    <!-- Lista -->
    <div v-if="cargando" class="space-y-3">
      <div v-for="i in 5" :key="i" class="h-20 bg-slate-100 dark:bg-white/5 rounded-2xl animate-pulse"></div>
    </div>

    <div v-else-if="lista.length === 0" class="text-center py-12 text-slate-400">
      <p class="text-4xl mb-3">📋</p>
      <p class="font-bold text-sm uppercase tracking-widest">{{ { HOY: 'Hoy no hay formularios', PENDIENTES: 'Nada pendiente' }[periodo] || 'Sin formularios' }}</p>
      <button v-if="periodo === 'HOY'" @click="periodo = 'TODOS'" class="mt-3 text-xs font-bold text-[#152C77] dark:text-blue-300 underline">
        Ver historial completo
      </button>
    </div>

    <div v-else class="space-y-3">
      <div v-for="f in lista" :key="f.id"
        class="bg-white dark:bg-white/5 rounded-2xl p-4 border border-slate-100 dark:border-white/10 cursor-pointer hover:border-[#152C77]/30 transition-colors"
        @click="seleccionado = seleccionado?.id === f.id ? null : f">

        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span :class="['text-[8px] font-black uppercase px-2 py-1 rounded-lg whitespace-nowrap', TIPOS[f.tipo]?.clase]">
              {{ TIPOS[f.tipo]?.etiqueta }}
            </span>
            <div class="min-w-0">
              <p v-if="f.radicado" class="text-[10px] font-black text-[#152C77] dark:text-blue-300">{{ f.radicado }}</p>
              <p class="font-black text-sm text-slate-800 dark:text-white truncate">{{ f.nombreCliente || `Tutor del ${f.telefono}` }}</p>
              <p class="text-[10px] text-slate-400">
                <template v-if="f.cedula">CC {{ f.cedula }} · </template>🐾 {{ f.nombreMascota || 'El tutor la escribe al firmar' }}
              </p>
            </div>
          </div>
          <div class="text-right shrink-0">
            <p class="text-[9px] text-slate-400">{{ formatFecha(f.timestamp) }}</p>
            <span v-if="f.estado === 'PENDIENTE_TUTOR'" class="text-[8px] font-bold block"
              :class="linkVencido(f) ? 'text-slate-500' : 'text-amber-600'">
              {{ linkVencido(f) ? 'Link vencido sin firmar' : f.linkAbiertoEn ? `👀 Lo abrió ${formatFecha(f.linkAbiertoEn)}, sin firmar` : '📩 Link sin abrir' }}
            </span>
            <span v-else-if="f.estado === 'PENDIENTE_VETERINARIO'" class="text-[8px] text-amber-600 font-bold block">Falta firma del veterinario</span>
            <span v-else-if="!f.estado && f.noVinoEn && !f.revisionCompletada" class="text-[8px] text-slate-500 font-bold block">🚫 No vino</span>
            <span v-else-if="!f.estado && !f.revisionCompletada" class="text-[8px] text-amber-600 font-bold block">⏳ Sin revisar</span>
            <span v-else-if="!f.estado && f.revisionTimestamp" class="text-[8px] text-green-600 font-bold block">✓ Ingresó {{ formatFecha(f.revisionTimestamp) }}</span>
            <span v-else-if="f.otpVerificado" class="text-[8px] text-green-600 font-bold">✓ Verificado</span>
          </div>
        </div>

        <!-- Detalle expandible -->
        <div v-if="seleccionado?.id === f.id" class="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 space-y-3 text-sm">
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div v-if="f.telefono">
              <span class="text-slate-400 font-bold uppercase text-[9px]">Teléfono</span>
              <p>{{ f.telefono }}</p>
            </div>
            <div v-if="f.email">
              <span class="text-slate-400 font-bold uppercase text-[9px]">Email</span>
              <p>{{ f.email }}</p>
            </div>
            <div v-if="f.especie">
              <span class="text-slate-400 font-bold uppercase text-[9px]">Mascota</span>
              <p>{{ f.especie }} · {{ f.raza }} · {{ f.sexo }}</p>
            </div>
            <div v-if="f.servicioSolicitado">
              <span class="text-slate-400 font-bold uppercase text-[9px]">Servicio</span>
              <p>{{ f.servicioSolicitado }}</p>
            </div>
            <div v-if="f.fechaIngreso">
              <span class="text-slate-400 font-bold uppercase text-[9px]">Ingreso</span>
              <p>{{ f.fechaIngreso }}</p>
            </div>
            <div v-if="f.fechaSalida">
              <span class="text-slate-400 font-bold uppercase text-[9px]">Salida</span>
              <p>{{ f.fechaSalida }}</p>
            </div>
          </div>

          <div v-if="f.detalleClinico" class="text-xs">
            <span class="text-slate-400 font-bold uppercase text-[9px]">Indicación del veterinario</span>
            <p v-for="linea in f.detalleClinico.split('\n')" :key="linea" class="text-slate-600 dark:text-slate-300">{{ linea }}</p>
          </div>

          <div v-if="f.tipo === 'VACUNACION' && f.checklistJson" class="text-xs">
            <span class="text-slate-400 font-bold uppercase text-[9px]">Antes de vacunar</span>
            <p v-for="(valor, clave) in checklist(f)" :key="clave"
              :class="['text-slate-600 dark:text-slate-300', String(valor).startsWith('Sí') && 'font-bold text-red-600 dark:text-red-400']">
              {{ PREGUNTAS_VACUNA[clave] || clave }}: {{ valor }}
            </p>
          </div>

          <div v-if="f.respuestasTutor" class="text-xs">
            <span class="text-slate-400 font-bold uppercase text-[9px]">{{ f.tipo === 'COSTOS' ? 'Lo que autorizó el tutor' : 'Respuestas del tutor' }}</span>
            <p v-for="linea in f.respuestasTutor.split('\n')" :key="linea"
              :class="['text-slate-600 dark:text-slate-300', respuestaAlerta(linea) && 'font-bold text-red-600 dark:text-red-400']">{{ linea }}</p>
          </div>

          <div v-if="f.observaciones" class="text-xs">
            <span class="text-slate-400 font-bold uppercase text-[9px]">Observaciones</span>
            <p class="text-slate-600 dark:text-slate-300">{{ f.observaciones }}</p>
          </div>

          <div v-if="f.carnetVacunasPath || f.formulaMedicaPath || f.fotoMascotaPath || f.presupuestoPath" class="flex flex-wrap gap-2">
            <button v-if="f.fotoMascotaPath" @click.stop="verAdjunto(f, 'foto')"
              class="flex-1 py-2 border border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300 font-black uppercase text-[9px] tracking-widest rounded-xl">
              🐾 Foto
            </button>
            <button v-if="f.presupuestoPath" @click.stop="verAdjunto(f, 'presupuesto')"
              class="flex-1 py-2 border border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300 font-black uppercase text-[9px] tracking-widest rounded-xl">
              🧾 Presupuesto
            </button>
            <button v-if="f.carnetVacunasPath" @click.stop="verAdjunto(f, 'carnet')"
              class="flex-1 py-2 border border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300 font-black uppercase text-[9px] tracking-widest rounded-xl">
              💉 Carnet de vacunas
            </button>
            <button v-if="f.formulaMedicaPath" @click.stop="verAdjunto(f, 'formula')"
              class="flex-1 py-2 border border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300 font-black uppercase text-[9px] tracking-widest rounded-xl">
              💊 Fórmula médica
            </button>
          </div>

          <!-- Firma preview -->
          <div v-if="f.firmaBase64" class="text-xs">
            <span class="text-slate-400 font-bold uppercase text-[9px] block mb-1">Firma</span>
            <img :src="f.firmaBase64" alt="Firma" class="h-16 border border-slate-200 dark:border-white/10 rounded-lg bg-white" />
          </div>

          <div v-if="f.estado" class="flex gap-2">
            <button v-if="f.estado === 'PENDIENTE_TUTOR' && !linkVencido(f)" @click.stop="verLink(f)"
              class="flex-1 py-2 bg-amber-500 text-white font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-amber-600 transition-colors">
              🔗 Ver link
            </button>
            <button v-if="f.estado === 'PENDIENTE_TUTOR'" @click.stop="generarOtroLink(f)"
              :class="['flex-1 py-2 font-black uppercase text-[9px] tracking-widest rounded-xl transition-colors',
                linkVencido(f) ? 'bg-amber-500 text-white hover:bg-amber-600' : 'border border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300']">
              🔄 Generar link nuevo
            </button>
            <button v-if="f.estado === 'PENDIENTE_VETERINARIO'" @click.stop="abrirFirmaVeterinario(f)"
              class="flex-1 py-2 bg-amber-500 text-white font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-amber-600 transition-colors">
              🩺 Revisar y completar
            </button>
            <button v-if="f.estado !== 'PENDIENTE_TUTOR'" @click.stop="descargarPdf(f)"
              class="flex-1 py-2 bg-[#152C77] text-white font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-[#DE1F27] transition-colors">
              ⬇ PDF
            </button>
          </div>

          <div v-else class="flex gap-2">
            <button v-if="!f.revisionCompletada" @click.stop="abrirRevision(f)"
              class="flex-1 py-2 bg-amber-500 text-white font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-amber-600 transition-colors">
              🔍 Completar revisión
            </button>
            <button v-if="!f.revisionCompletada && !f.noVinoEn" @click.stop="marcarNoVino(f)"
              class="py-2 px-3 border border-slate-200 dark:border-white/10 text-slate-500 font-black uppercase text-[9px] tracking-widest rounded-xl hover:border-slate-400 transition-colors">
              🚫 No vino
            </button>
            <span v-if="f.revisionCompletada" class="flex-1 py-2 text-center text-[9px] font-black uppercase text-green-600 bg-green-50 rounded-xl">
              ✓ Revisión completada
            </span>
            <button @click.stop="descargarPdf(f)"
              class="flex-1 py-2 bg-[#152C77] text-white font-black uppercase text-[9px] tracking-widest rounded-xl hover:bg-[#DE1F27] transition-colors">
              ⬇ PDF
            </button>
          </div>

          <div class="flex gap-2">
            <button v-if="f.pdfOriginalPath && f.pdfOriginalPath !== f.pdfPath" @click.stop="descargarPdf(f, true)"
              class="flex-1 py-2 border border-[#152C77] text-[#152C77] dark:text-white dark:border-white/30 font-black uppercase text-[9px] tracking-widest rounded-xl">
              ⬇ PDF original firmado
            </button>
            <button @click.stop="alternarEvidencia(f)"
              class="flex-1 py-2 border border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300 font-black uppercase text-[9px] tracking-widest rounded-xl">
              🧾 {{ evidencias[f.id] ? 'Ocultar historial' : 'Historial' }}
            </button>
          </div>

          <div v-if="evidencias[f.id]" class="text-xs space-y-2 border-t border-slate-100 dark:border-white/10 pt-3" @click.stop>
            <p v-if="evidencias[f.id].originalIntacto === true" class="font-bold text-green-600">✓ El PDF original está intacto</p>
            <p v-else-if="evidencias[f.id].originalIntacto === false" class="font-bold text-red-600">⚠ El PDF original no coincide con su huella o no se encuentra</p>
            <p v-else class="text-slate-400">Este documento se firmó antes de que se guardara el PDF original.</p>
            <p v-if="evidencias[f.id].huellaOriginal" class="text-[10px] text-slate-400 break-all">Huella SHA-256: {{ evidencias[f.id].huellaOriginal }}</p>
            <ul class="space-y-1.5">
              <li v-for="e in evidencias[f.id].eventos" :key="e.id">
                <p class="font-bold text-slate-700 dark:text-slate-200">
                  {{ NOMBRE_EVENTO[e.tipo] || e.tipo }}<template v-if="e.tipo === 'CODIGO_VERIFICADO'"> por {{ e.canal === 'CORREO' ? 'correo' : 'WhatsApp' }}</template>
                </p>
                <p class="text-[10px] text-slate-400 break-all">
                  {{ formatFecha(e.momento) }}<template v-if="e.destino"> · {{ e.destino }}</template><template v-if="e.ip"> · IP {{ e.ip }}</template>
                </p>
                <p v-if="e.detalle" class="text-[10px] text-slate-400 break-all">{{ e.detalle }}</p>
              </li>
              <li v-if="!evidencias[f.id].eventos.length" class="text-slate-400">Sin eventos registrados.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal revisión de ingreso -->
  <Teleport to="body">
    <div v-if="modalRevision" class="fixed inset-0 z-[9000] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="absolute inset-0 bg-black/50" @click="modalRevision = null"></div>
      <div class="relative bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div class="p-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-slate-400">Revisión de ingreso</p>
            <h3 class="font-black text-slate-800 dark:text-white">{{ modalRevision.nombreMascota }}</h3>
            <p class="text-xs text-slate-400">{{ modalRevision.nombreCliente }} · {{ modalRevision.tipo }}</p>
          </div>
          <button @click="modalRevision = null" class="text-slate-400 hover:text-slate-600 text-xl">✕</button>
        </div>

        <div class="p-5 space-y-4">
          <!-- Peso -->
          <div>
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Peso (kg)</label>
            <input v-model="revision.pesoKg" type="number" step="0.1" placeholder="Ej: 4.5"
              class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
          </div>

          <!-- Estado físico -->
          <div v-if="!revisionSimple">
            <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Estado físico al ingreso</p>
            <div class="space-y-2">
              <div v-for="(label, campo) in { ojos: 'Ojos', orejas: 'Orejas', boca: 'Boca y dientes', piel: 'Piel y pelaje', pulpejos: 'Pulpejos', zonaPerianal: 'Zona perianal' }"
                :key="campo" class="flex items-center justify-between gap-3">
                <span class="text-sm font-medium text-slate-700 dark:text-slate-200 w-28 shrink-0">{{ label }}</span>
                <div class="flex gap-2 flex-1">
                  <button v-for="op in ['Normal', 'Anormal']" :key="op"
                    @click="revision[campo] = op"
                    :class="['flex-1 py-1.5 text-[9px] font-black uppercase rounded-xl border transition-colors',
                      revision[campo] === op
                        ? op === 'Normal' ? 'bg-green-500 text-white border-green-500' : 'bg-red-500 text-white border-red-500'
                        : 'border-slate-200 dark:border-white/10 text-slate-400 hover:border-slate-300']">
                    {{ op }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="!revisionSimple" class="space-y-2">
            <div v-for="(label, campo) in { desenrede: 'Desenrede', ectoparasitos: 'Ectoparásitos' }"
              :key="campo" class="flex items-center justify-between gap-3">
              <span class="text-sm font-medium text-slate-700 dark:text-slate-200 w-28 shrink-0">{{ label }}</span>
              <div class="flex gap-2 flex-1">
                <button v-for="op in ['No', 'Sí']" :key="op"
                  @click="revision[campo] = op"
                  :class="['flex-1 py-1.5 text-[9px] font-black uppercase rounded-xl border transition-colors',
                    revision[campo] === op
                      ? op === 'No' ? 'bg-green-500 text-white border-green-500' : 'bg-red-500 text-white border-red-500'
                      : 'border-slate-200 dark:border-white/10 text-slate-400 hover:border-slate-300']">
                  {{ op }}
                </button>
              </div>
            </div>
          </div>

          <div>
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">{{ revisionSimple ? 'Valor' : 'Valor del servicio desde' }}</label>
            <input v-model="revision.valorServicio" type="text" placeholder="Ej: $60.000"
              class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
          </div>

          <!-- Observaciones -->
          <div v-if="!revisionSimple">
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Observaciones del ingreso</label>
            <textarea v-model="revision.observacionesIngreso" rows="3" placeholder="Estado general, comportamiento, notas de quien recibe..."
              class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]"></textarea>
          </div>

          <!-- Quien recibe -->
          <div>
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Persona que recibe *</label>
            <input v-model="empleadoRevision" type="text" placeholder="Tu nombre"
              class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
          </div>

          <p v-if="!revisionCompleta" class="text-xs text-center text-slate-500">{{ revisionSimple ? 'Escribe quién recibe para guardar.' : 'Marca cada punto y escribe quién recibe para guardar.' }}</p>

          <button @click="guardarRevision" :disabled="enviandoRevision || !revisionCompleta"
            class="w-full py-3.5 bg-[#152C77] text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-[#DE1F27] transition-colors disabled:opacity-50">
            {{ enviandoRevision ? 'Guardando...' : '✓ Guardar revisión y regenerar PDF' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- Modal nuevo formato clínico -->
  <Teleport to="body">
    <div v-if="modalNuevo" class="fixed inset-0 z-[9000] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="absolute inset-0 bg-black/50" @click="modalNuevo = false"></div>
      <div class="relative bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div class="p-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
          <h3 class="font-black text-slate-800 dark:text-white">Autorización de costos</h3>
          <button @click="modalNuevo = false" class="text-slate-400 hover:text-slate-600 text-xl">✕</button>
        </div>
        <div class="p-5 space-y-3">
          <div v-for="c in [
            { campo: 'telefono', label: 'Celular con WhatsApp *', tipo: 'tel', ayuda: 'El código para abrir el documento llega a este número.' },
            { campo: 'nombreCliente', label: 'Nombre del tutor', ayuda: 'Solo para saludarlo en el WhatsApp. Su cédula y los datos de la mascota los llena él al abrir el link.' },
            { campo: 'email', label: 'Correo (respaldo si el WhatsApp no llega)', tipo: 'email' },
          ]" :key="c.campo">
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">{{ c.label }}</label>
            <input v-model="nuevo[c.campo]" :type="c.tipo || 'text'"
              class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
            <p v-if="c.ayuda" class="text-[10px] text-slate-400 mt-1">{{ c.ayuda }}</p>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div v-for="c in [{ campo: 'nombreMascota', label: 'Mascota' }, { campo: 'historiaClinica', label: 'Historia clínica No.' }]" :key="c.campo">
              <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">{{ c.label }}</label>
              <input v-model="nuevo[c.campo]" type="text"
                class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
            </div>
          </div>
          <div v-if="DETALLE[nuevo.tipo]" class="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
            <p class="text-[9px] font-black uppercase tracking-widest text-[#152C77] dark:text-blue-300">Indicación del veterinario</p>
            <div v-for="d in DETALLE[nuevo.tipo]" :key="nuevo.tipo + d.clave">
              <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">{{ d.label }}</label>
              <input v-model="nuevo.detalle[d.clave]" type="text" :placeholder="d.ejemplo"
                class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
            </div>
          </div>
          <div v-if="nuevo.tipo === 'COSTOS'" class="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
            <p class="text-[9px] font-black uppercase tracking-widest text-[#152C77] dark:text-blue-300">Presupuesto *</p>
            <CampoArchivo v-model="nuevo.presupuesto" etiqueta="Captura del presupuesto" ayuda="La imagen del Excel. El tutor la ve antes de firmar y queda en el PDF." solo-fotos :max-lado="2400" />
            <p class="text-[10px] text-slate-400 pt-2">También puedes escribir los ítems, con o sin imagen. El tutor marca Sí o No en cada uno antes de firmar.</p>
            <div v-for="(item, i) in nuevo.items" :key="i" class="flex gap-2 items-center">
              <input v-model="item.concepto" type="text" placeholder="Ej: Hemograma, medicamentos"
                class="flex-1 min-w-0 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
              <input v-model="item.valor" type="number" min="0" step="1000" inputmode="numeric" placeholder="Valor"
                class="w-28 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
              <button type="button" @click="nuevo.items.length > 1 ? nuevo.items.splice(i, 1) : (nuevo.items[0] = { concepto: '', valor: '' })"
                class="text-slate-400 hover:text-red-500 text-lg px-1" aria-label="Quitar ítem">✕</button>
            </div>
            <div class="flex items-center justify-between">
              <button type="button" @click="nuevo.items.push({ concepto: '', valor: '' })" :disabled="nuevo.items.length >= 30"
                class="text-xs font-bold text-[#152C77] dark:text-blue-300 disabled:opacity-40">+ Agregar ítem</button>
              <span class="text-xs font-bold text-slate-500">Total: {{ pesos(totalCosto) }}</span>
            </div>
          </div>
          <div v-if="nuevo.tipo === 'DECLINACION'">
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Tratamiento o procedimiento rechazado *</label>
            <textarea v-model="nuevo.tratamientoRechazado" rows="2"
              class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]"></textarea>
          </div>
          <div v-if="linkAbiertoIgual" class="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-4 space-y-3">
            <p class="text-xs font-bold text-amber-800 dark:text-amber-200">
              Ya hay un link de {{ CLINICOS.find(t => t.valor === nuevo.tipo)?.nombre.split(' (')[0].toLowerCase() }} sin firmar para este celular<template v-if="linkAbiertoIgual.nombreCliente"> ({{ linkAbiertoIgual.nombreCliente }}<template v-if="linkAbiertoIgual.nombreMascota"> · 🐾 {{ linkAbiertoIgual.nombreMascota }}</template>)</template>.
            </p>
            <p class="text-[11px] text-amber-700 dark:text-amber-300">
              Creado {{ formatFecha(linkAbiertoIgual.creado) }} · {{ linkAbiertoIgual.abierto ? `lo abrió ${formatFecha(linkAbiertoIgual.abierto)}` : 'todavía no lo abre' }} · vence {{ formatFecha(linkAbiertoIgual.expira) }}
            </p>
            <button @click="verLink(linkAbiertoIgual)"
              class="w-full py-3 bg-amber-500 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-amber-600 transition-colors">
              🔗 Usar ese link
            </button>
          </div>
          <p v-if="errorNuevo" class="text-red-500 text-sm">{{ errorNuevo }}</p>
          <button @click="crearFormato(!!linkAbiertoIgual)" :disabled="creando || !nuevoValido"
            :class="['w-full py-3.5 font-black uppercase text-[10px] tracking-widest rounded-2xl transition-colors disabled:opacity-50',
              linkAbiertoIgual ? 'border border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300' : 'bg-[#152C77] text-white hover:bg-[#DE1F27]']">
            {{ creando ? 'Creando...' : linkAbiertoIgual ? 'Es otra mascota: crear otro link' : 'Crear y generar link' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- Modal del link: recién creado o vuelto a abrir desde la lista -->
  <Teleport to="body">
    <div v-if="linkGenerado" class="fixed inset-0 z-[9000] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="absolute inset-0 bg-black/50" @click="linkGenerado = null"></div>
      <div class="relative bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto shadow-2xl p-5 space-y-4 text-center">
        <button @click="linkGenerado = null" class="absolute right-5 top-5 text-slate-400 hover:text-slate-600 text-xl">✕</button>
        <h3 class="font-black text-slate-800 dark:text-white">Link listo para {{ linkGenerado.nombre || linkGenerado.telefono }}</h3>
        <img :src="linkGenerado.qr" alt="Código QR del documento" class="mx-auto w-56 h-56 rounded-xl bg-white p-2" />
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Vence: {{ formatFecha(linkGenerado.expira) }}. Solo se puede usar una vez y pedirá un código al WhatsApp del tutor.
        </p>
        <p v-if="linkGenerado.tipo === 'EUTANASIA'" class="text-xs font-bold text-amber-700 bg-amber-50 rounded-xl p-3">
          Este documento se firma en la clínica: pide al tutor que escanee el QR, después de hablar con el veterinario.
        </p>
        <a v-else :href="whatsappLink(linkGenerado)" target="_blank"
          class="block py-3 bg-green-500 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl">
          Enviar por WhatsApp
        </a>
        <button @click="copiarLinkGenerado"
          class="w-full py-3 bg-[#152C77]/10 text-[#152C77] dark:text-blue-300 font-black uppercase text-[10px] tracking-widest rounded-2xl">
          Copiar link
        </button>
      </div>
    </div>
  </Teleport>

  <!-- Modal firma del veterinario -->
  <Teleport to="body">
    <div v-if="modalVeterinario" class="fixed inset-0 z-[9000] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="absolute inset-0 bg-black/50" @click="modalVeterinario = null"></div>
      <div class="relative bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-[9px] font-black uppercase tracking-widest text-slate-400">{{ modalVeterinario.radicado }}</p>
            <h3 class="font-black text-slate-800 dark:text-white">Revisión del médico veterinario</h3>
            <p class="text-xs text-slate-400">{{ modalVeterinario.nombreCliente }} · 🐾 {{ modalVeterinario.nombreMascota }}</p>
          </div>
          <button @click="modalVeterinario = null" class="text-slate-400 hover:text-slate-600 text-xl">✕</button>
        </div>
        <div v-if="modalVeterinario.respuestasTutor && modalVeterinario.tipo !== 'COSTOS'" class="text-xs rounded-xl bg-slate-50 dark:bg-white/5 p-3">
          <p class="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Respuestas del tutor</p>
          <p v-for="linea in modalVeterinario.respuestasTutor.split('\n')" :key="linea" class="text-slate-600 dark:text-slate-300">{{ linea }}</p>
        </div>
        <div v-if="Object.values(faltaVet).some(Boolean)" class="space-y-3 pb-3 border-b border-slate-100 dark:border-white/10">
          <p class="text-[9px] font-black uppercase tracking-widest text-[#152C77] dark:text-blue-300">Completa antes de firmar</p>
          <div v-if="faltaVet.historiaClinica">
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Historia clínica No. *</label>
            <input v-model="datosVet.historiaClinica" type="text" class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
          </div>
          <template v-if="faltaVet.detalle">
            <div v-for="d in DETALLE[modalVeterinario.tipo]" :key="d.clave">
              <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">{{ d.label }}</label>
              <input v-model="datosVet.detalle[d.clave]" type="text" :placeholder="d.ejemplo" class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
            </div>
          </template>
          <div v-if="faltaVet.tratamientoRechazado">
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Tratamiento o procedimiento rechazado *</label>
            <textarea v-model="datosVet.tratamientoRechazado" rows="2" class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]"></textarea>
          </div>
          <div v-if="faltaVet.items" class="space-y-2">
            <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Ítems y valores que autorizó el tutor *</label>
            <div v-for="(item, i) in datosVet.items" :key="i" class="flex gap-2 items-center">
              <input v-model="item.concepto" type="text" placeholder="Ej: Hemograma" class="flex-1 min-w-0 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
              <input v-model="item.valor" type="number" min="0" step="1000" inputmode="numeric" placeholder="Valor" class="w-28 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
              <button type="button" @click="datosVet.items.length > 1 ? datosVet.items.splice(i, 1) : (datosVet.items[0] = { concepto: '', valor: '' })"
                class="text-slate-400 hover:text-red-500 text-lg px-1" aria-label="Quitar ítem">✕</button>
            </div>
            <div class="flex items-center justify-between">
              <button type="button" @click="datosVet.items.push({ concepto: '', valor: '' })" :disabled="datosVet.items.length >= 30"
                class="text-xs font-bold text-[#152C77] dark:text-blue-300 disabled:opacity-40">+ Agregar ítem</button>
              <span class="text-xs font-bold text-slate-500">Total: {{ pesos(itemsVet.reduce((t, i) => t + i.valor, 0)) }}</span>
            </div>
          </div>
        </div>
        <div>
          <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Nombre del médico veterinario *</label>
          <input v-model="firmaVet.nombre" type="text"
            class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
        </div>
        <div>
          <label class="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Matrícula profesional (MP) *</label>
          <input v-model="firmaVet.matricula" type="text"
            class="w-full border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-white/5 dark:text-white focus:outline-none focus:border-[#152C77]" />
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-400">El PDF dice que este médico informó y revisó el formato. No se dibuja firma.</p>
        <p v-if="errorVet" class="text-red-500 text-sm">{{ errorVet }}</p>
        <button @click="firmarVeterinario" :disabled="firmandoVet || !datosVetCompletos || !firmaVet.nombre.trim() || !firmaVet.matricula.trim()"
          class="w-full py-3.5 bg-[#152C77] text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-[#DE1F27] transition-colors disabled:opacity-50">
          {{ firmandoVet ? 'Guardando...' : 'Revisado: enviar copia al tutor' }}
        </button>
      </div>
    </div>
  </Teleport>
</template>
