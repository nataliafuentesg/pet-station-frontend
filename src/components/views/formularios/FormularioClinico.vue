<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api/axios'
import FirmaCanvas from './FirmaCanvas.vue'
import InicioFormulario from './InicioFormulario.vue'
import CampoCedula from './CampoCedula.vue'
import PreguntaSiNo from './PreguntaSiNo.vue'
import TerminosFormulario from './TerminosFormulario.vue'
import ConfirmarCorreo from './ConfirmarCorreo.vue'

// La dirección usa nombres que el cliente entiende; el servidor usa los tipos internos
const TIPOS = {
  hospitalizacion: 'HOSPITALIZACION',
  medicacion: 'MEDICACION',
  cirugia: 'CONSENTIMIENTO',
  eutanasia: 'EUTANASIA',
  declinacion: 'DECLINACION',
  anestesia: 'ANESTESIA',
  muestras: 'MUESTRAS',
  costos: 'COSTOS',
  radiografias: 'RADIOGRAFIA',
}
const route = useRoute()
const tipo = TIPOS[route.params.slug]

const paso = ref('cargando') // cargando | error | verificar | datos | documento | correo | firma | listo
const formato = ref(null)
const mensaje = ref('')
const sesionVerificada = ref(false)
const enviando = ref(false)
const error = ref('')
const radicado = ref('')
const copiaPendiente = ref(false)
const firmaBase64 = ref('')
const terminos = ref({ aceptado: false, version: '' })
const respuestas = reactive({})
const cedulaGuardada = ref('')
const hoy = new Date().toLocaleDateString('en-CA')

const form = reactive({
  cedula: '', nombreCliente: '', telefono: '', email: '', direccion: '',
  nombreMascota: '', especie: '', raza: '', color: '', fechaNacimiento: '', sexo: '',
  tratamientoRechazado: '', motivoDeclinacion: '', observaciones: ''
})

const esDeclinacion = tipo === 'DECLINACION'
const telefonoValido = computed(() => form.telefono.replace(/\D/g, '').length >= 10)
const correoValido = computed(() => !form.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
const datosValidos = computed(() =>
  form.cedula.toString().trim() && form.nombreCliente.trim() && telefonoValido.value && form.nombreMascota.trim() && correoValido.value
)
const respuestasCompletas = computed(() =>
  (formato.value?.preguntas || []).every(p => p.tipo === 'SI_NO' ? ['Sí', 'No'].includes(respuestas[p.clave]) : /^\d{2}:\d{2}$/.test(respuestas[p.clave] || ''))
)
const puedeFirmar = computed(() =>
  terminos.value.aceptado && respuestasCompletas.value && (!esDeclinacion || form.tratamientoRechazado.trim() && form.motivoDeclinacion.trim())
)
const preambulo = computed(() =>
  `Yo, ${form.nombreCliente.trim()}, mayor de edad, identificado con C.C. No. ${form.cedula.toString().trim()}, en calidad de propietario(a) y/o responsable de la mascota: ${form.nombreMascota.trim()}.`
)

// El lienzo se vuelve a montar vacío al regresar a la firma
watch(paso, p => {
  if (p !== 'firma') firmaBase64.value = ''
})

onMounted(async () => {
  if (!tipo) {
    mensaje.value = 'Este formato no existe. Revisa el link que te enviamos.'
    paso.value = 'error'
    return
  }
  try {
    const { data } = await api.get(`/formularios/clinicos/${tipo}`)
    formato.value = data
    paso.value = data.verificar ? 'verificar' : 'datos'
  } catch (e) {
    mensaje.value = e.response?.data?.error || 'No pudimos abrir el formato. Intenta de nuevo en unos minutos.'
    paso.value = 'error'
  }
})

function onIdentificado(datos) {
  form.telefono = datos.telefono
  sesionVerificada.value = true
  const perfil = datos.perfil || {}
  form.nombreCliente = perfil.nombreCliente || ''
  form.email = datos.correoVerificado || perfil.email || ''
  form.direccion = perfil.direccion || ''
  if (datos.mascota) {
    for (const campo of ['nombreMascota', 'especie', 'raza', 'color', 'fechaNacimiento', 'sexo']) form[campo] = datos.mascota[campo] || ''
  }
  paso.value = 'datos'
}

function continuar() {
  paso.value = form.email.trim() ? 'correo' : 'firma'
}

async function enviar() {
  enviando.value = true
  error.value = ''
  try {
    const { data } = await api.post('/formularios/clinicos/guardar', {
      aceptaTerminos: terminos.value.aceptado,
      versionTerminos: terminos.value.version,
      datos: {
        ...form,
        tipo,
        cedula: form.cedula.toString().trim(),
        telefono: form.telefono.replace(/\D/g, ''),
        email: form.email.trim(),
        emailConfirmado: !!form.email.trim(),
        respuestas: { ...respuestas },
        firmaBase64: firmaBase64.value
      }
    })
    radicado.value = data.radicado
    copiaPendiente.value = data.copiaPendiente
    paso.value = 'listo'
  } catch (e) {
    error.value = e.response?.data?.message || e.response?.data?.error || 'No se pudo enviar el documento'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div class="bg-[#152C77] text-white py-6 px-4 text-center">
      <img src="/images/logo-pet-station.png" alt="Pet Station" class="w-10 h-10 mx-auto mb-2 rounded-lg" />
      <h1 class="text-xl font-black uppercase tracking-wide">Pet Station</h1>
      <p class="text-sm opacity-80 mt-1">{{ formato?.terminos.subtitulo || formato?.terminos.titulo || 'Documento para firmar' }}</p>
    </div>

    <div class="max-w-lg mx-auto px-4 py-6 space-y-5">
      <p v-if="paso === 'cargando'" class="text-center text-sm text-gray-400 py-12">Abriendo...</p>

      <div v-else-if="paso === 'error'" class="bg-white rounded-2xl p-6 shadow-sm text-center space-y-4">
        <p class="text-sm text-gray-600">{{ mensaje }}</p>
        <a href="https://wa.me/573053462413" target="_blank"
          class="inline-block px-6 py-3 bg-green-500 text-white font-bold rounded-2xl text-sm">Contactar por WhatsApp</a>
      </div>

      <InicioFormulario v-else-if="paso === 'verificar'" @listo="onIdentificado" />

      <div v-if="formato" v-show="paso === 'datos'" class="space-y-5">
        <div class="bg-white rounded-2xl p-5 shadow-sm">
          <h2 class="font-black uppercase text-sm text-[#152C77] mb-4 tracking-wide">Datos del propietario</h2>
          <div class="space-y-3">
            <CampoCedula v-model="form.cedula" v-model:guardada="cedulaGuardada" />
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Nombre completo *</label>
              <input v-model="form.nombreCliente" type="text" placeholder="Tu nombre"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Celular con WhatsApp *</label>
              <p v-if="sesionVerificada" class="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 text-gray-700">{{ form.telefono }}</p>
              <input v-else v-model="form.telefono" type="tel" inputmode="numeric" placeholder="Ej: 3001234567"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Correo</label>
              <input v-model="form.email" type="email" placeholder="Para enviarte copia del documento firmado"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
              <p v-if="!correoValido" class="text-xs text-red-500 mt-1">Revisa el correo, parece incompleto.</p>
              <p v-else-if="!form.email.trim()" class="text-xs text-amber-600 mt-1">Sin correo no te podemos enviar la copia.</p>
            </div>
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Dirección</label>
              <input v-model="form.direccion" type="text" placeholder="opcional"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 shadow-sm">
          <h2 class="font-black uppercase text-sm text-[#152C77] mb-4 tracking-wide">Datos de la mascota</h2>
          <div class="grid grid-cols-2 gap-3">
            <div class="col-span-2">
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Nombre *</label>
              <input v-model="form.nombreMascota" type="text" placeholder="Nombre de tu mascota"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Especie</label>
              <select v-model="form.especie" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]">
                <option value="">Selecciona</option>
                <option>Perro</option>
                <option>Gato</option>
                <option>Otro</option>
              </select>
            </div>
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Sexo</label>
              <select v-model="form.sexo" class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]">
                <option value="">Selecciona</option>
                <option>Macho</option>
                <option>Hembra</option>
              </select>
            </div>
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Raza</label>
              <input v-model="form.raza" type="text" placeholder="Ej: Criollo"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
            <div>
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Fecha de nacimiento</label>
              <input v-model="form.fechaNacimiento" type="date" :max="hoy"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
            <div class="col-span-2">
              <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Color</label>
              <input v-model="form.color" type="text" placeholder="Ej: Blanco"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
          </div>
        </div>

        <button @click="paso = 'documento'" :disabled="!datosValidos"
          class="w-full py-4 bg-[#152C77] text-white font-black uppercase text-sm tracking-widest rounded-2xl disabled:opacity-40 active:scale-95 transition-transform">
          Continuar → Leer documento
        </button>
      </div>

      <!-- v-show: al corregir el correo no se pierden las respuestas ni la casilla marcada -->
      <div v-if="formato" v-show="paso === 'documento'" class="space-y-5">
        <div class="bg-white rounded-2xl p-5 shadow-sm">
          <h2 class="font-black uppercase text-sm text-[#152C77] tracking-wide">{{ formato.terminos.titulo }}</h2>
          <p v-if="formato.terminos.subtitulo" class="text-xs font-bold text-[#DE1F27] mt-1">{{ formato.terminos.subtitulo }}</p>
          <p class="text-sm text-gray-700 leading-relaxed mt-4">{{ preambulo }}</p>
          <button type="button" @click="paso = 'datos'" class="text-xs font-bold text-[#152C77] underline mt-4">Corregir mis datos</button>
        </div>

        <div v-if="formato.preguntas?.length" class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
          <p class="text-xs font-bold text-gray-500 uppercase tracking-wide">Antes de firmar</p>
          <template v-for="p in formato.preguntas" :key="p.clave">
            <PreguntaSiNo v-if="p.tipo === 'SI_NO'" v-model="respuestas[p.clave]" :pregunta="p.texto"
              :opciones="[['Sí', 'Sí'], ['No', 'No']]" />
            <div v-else>
              <label class="text-sm text-gray-700 block mb-1.5">{{ p.texto }} <span class="text-red-500">*</span></label>
              <input v-model="respuestas[p.clave]" type="time"
                class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]" />
            </div>
          </template>
        </div>

        <div v-if="esDeclinacion" class="bg-white rounded-2xl p-5 shadow-sm space-y-3">
          <div>
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Tratamiento o procedimiento que no autorizas *</label>
            <textarea v-model="form.tratamientoRechazado" rows="2" placeholder="Si no lo sabes, pregúntale al veterinario"
              class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]"></textarea>
          </div>
          <div>
            <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Motivo de la declinación *</label>
            <textarea v-model="form.motivoDeclinacion" rows="3"
              class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]"></textarea>
          </div>
        </div>

        <TerminosFormulario :tipo="tipo" :terminos="formato.terminos" @cambio="v => terminos = v" />

        <div class="bg-white rounded-2xl p-5 shadow-sm">
          <label class="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Observaciones</label>
          <textarea v-model="form.observaciones" rows="2" placeholder="Algo que el veterinario deba saber (opcional)"
            class="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#152C77]"></textarea>
        </div>

        <p v-if="terminos.aceptado && !puedeFirmar" class="text-xs text-center text-gray-500">Responde todas las preguntas marcadas con * para continuar.</p>

        <button @click="continuar" :disabled="!puedeFirmar"
          class="w-full py-4 bg-[#152C77] text-white font-black uppercase text-sm tracking-widest rounded-2xl disabled:opacity-40 active:scale-95 transition-transform">
          Continuar → Firmar
        </button>
      </div>

      <ConfirmarCorreo v-if="paso === 'correo'" :email="form.email.trim()" @confirmar="paso = 'firma'" @corregir="paso = 'datos'" />

      <template v-else-if="paso === 'firma'">
        <div class="bg-white rounded-2xl p-5 shadow-sm">
          <h2 class="font-black uppercase text-sm text-[#152C77] mb-2 tracking-wide">Firma del propietario</h2>
          <p class="text-xs text-gray-500 mb-4 leading-relaxed">Esta firma tiene validez legal conforme a la Ley 527 de 1999.</p>
          <FirmaCanvas @firmado="v => firmaBase64 = v" />
        </div>
        <p v-if="error" class="text-red-500 text-sm text-center">{{ error }}</p>
        <button @click="enviar" :disabled="enviando || !firmaBase64"
          class="w-full py-4 bg-[#DE1F27] text-white font-black uppercase text-sm tracking-widest rounded-2xl disabled:opacity-40 active:scale-95 transition-transform">
          {{ enviando ? 'Enviando...' : 'Firmar documento' }}
        </button>
        <button type="button" @click="paso = 'documento'" :disabled="enviando"
          class="w-full py-3 text-sm font-bold text-[#152C77] disabled:opacity-40">← Volver al documento</button>
      </template>

      <div v-else-if="paso === 'listo'" class="text-center py-12 space-y-4">
        <h2 class="font-black uppercase text-xl text-[#152C77]">Documento firmado</h2>
        <div class="bg-white rounded-2xl p-4 shadow-sm max-w-xs mx-auto">
          <p class="text-xs font-bold text-gray-500 uppercase tracking-wide">Radicado No.</p>
          <p class="text-xl font-black text-[#152C77]">{{ radicado }}</p>
        </div>
        <p class="text-gray-500 text-sm max-w-xs mx-auto">
          Ya lo recibimos, no tienes que hacer nada más.
          <template v-if="copiaPendiente"> Te enviamos la copia a {{ form.email.trim() }}.</template>
        </p>
      </div>
    </div>
  </div>
</template>
