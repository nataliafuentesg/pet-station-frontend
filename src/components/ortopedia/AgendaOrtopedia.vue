<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
import api from '@/api/axios';
import CfTurnstile from '@/components/shared/CfTurnstile.vue';
import { useTracking } from '@/composables/useTracking';
import { useWaTracking } from '@/composables/useWaTracking';

const props = defineProps({
  telefono: { type: String, required: true },
  motivo: { type: String, default: '' },
});

const { trackCitaAgendada } = useTracking();
const { trackWaClick } = useWaTracking();
const CF_SITE_KEY = import.meta.env.VITE_CF_TURNSTILE_KEY || 'PENDING';

const cargando = ref(true);
const fallo = ref(false);
const dias = ref([]);
const dia = ref(null);
const hora = ref('');
const enviando = ref(false);
const error = ref('');
const agendada = ref(null);
const autorizoDatos = ref(false);
const turnstileToken = ref('');
const turnstileRef = ref(null);

const form = reactive({
  nombreMascota: '',
  especie: 'CANINO',
  nombreTutor: '',
  apellidoTutor: '',
  emailTutor: '',
  telefonoTutor: '',
  motivo: '',
});

watch(() => props.motivo, (m) => { if (m) form.motivo = m; }, { immediate: true });

const fechaLarga = (iso, opts) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-CO', opts);
const horaBonita = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const sufijo = h >= 12 ? 'pm' : 'am';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${sufijo}`;
};

const horasDelDia = computed(() => dias.value.find((d) => d.fecha === dia.value)?.horas || []);

const waLink = computed(() => {
  const msj = 'Hola Pet Station! 🐾 Quiero agendar una valoración de ortopedia con el Dr. Fontecha.';
  return `https://wa.me/${props.telefono}?text=${encodeURIComponent(msj)}`;
});

async function cargar() {
  cargando.value = true;
  fallo.value = false;
  try {
    const { data } = await api.get('/citas/ortopedia/disponibilidad', { params: { dias: 28 } });
    dias.value = data.activa ? data.dias : [];
    if (!dias.value.some((d) => d.fecha === dia.value)) {
      dia.value = dias.value[0]?.fecha || null;
      hora.value = '';
    }
  } catch {
    fallo.value = true;
    dias.value = [];
  } finally {
    cargando.value = false;
  }
}

onMounted(cargar);

function elegirDia(f) {
  dia.value = f;
  hora.value = '';
}

function validar() {
  if (!hora.value) return 'Elige un horario.';
  if (!form.nombreMascota.trim()) return 'Escribe el nombre de tu mascota.';
  if (!form.nombreTutor.trim()) return 'Escribe tu nombre.';
  if (!/^\S+@\S+\.\S+$/.test(form.emailTutor.trim())) return 'Escribe un correo válido.';
  if (!/^\d{10}$/.test(form.telefonoTutor.replace(/\s/g, ''))) return 'El celular debe tener 10 dígitos.';
  if (!form.motivo.trim()) return 'Cuéntanos qué tiene tu mascota.';
  if (!autorizoDatos.value) return 'Debes autorizar el tratamiento de datos.';
  return '';
}

const getCookie = (name) => document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))?.[2] || null;

async function agendar() {
  error.value = validar();
  if (error.value) return;
  enviando.value = true;
  try {
    await api.post('/citas/agendar', {
      ...form,
      telefonoTutor: form.telefonoTutor.replace(/\s/g, ''),
      servicioTipo: 'ORTOPEDIA',
      fechaHora: `${dia.value}T${hora.value}:00`,
      fbp: getCookie('_fbp'),
      fbc: getCookie('_fbc'),
      turnstileToken: turnstileToken.value,
    });
    trackCitaAgendada('ORTOPEDIA', form.especie, 'pagina_ortopedia');
    agendada.value = { fecha: dia.value, hora: hora.value, mascota: form.nombreMascota.trim() };
  } catch (e) {
    error.value = e.response?.data?.message || 'No pudimos agendar la cita. Inténtalo de nuevo o escríbenos por WhatsApp.';
    turnstileToken.value = '';
    turnstileRef.value?.reset();
    cargar();
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <div class="bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-[2.5rem] p-5 md:p-10">

    <!-- Cita agendada -->
    <div v-if="agendada" class="text-center py-10 space-y-4" aria-live="polite">
      <div class="text-5xl">✅</div>
      <h3 class="text-2xl md:text-3xl font-[1000] uppercase italic text-[#152C77] dark:text-white">¡Valoración agendada!</h3>
      <p class="text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
        <strong>{{ agendada.mascota }}</strong> tiene cita con el Dr. Fontecha el
        <strong>{{ fechaLarga(agendada.fecha, { weekday: 'long', day: 'numeric', month: 'long' }) }}</strong> a las
        <strong>{{ horaBonita(agendada.hora) }}</strong>. Te enviamos la confirmación por correo y WhatsApp.
      </p>
      <p class="text-sm text-slate-500 dark:text-slate-400">Si tu mascota tiene radiografías, tráelas a la cita.</p>
    </div>

    <div v-else-if="cargando" class="py-16 text-center text-slate-500 dark:text-slate-400 text-sm">Cargando horarios del Dr. Fontecha…</div>

    <!-- Sin horarios en línea -->
    <div v-else-if="!dias.length" class="py-10 text-center space-y-5">
      <p class="text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
        {{ fallo ? 'No pudimos cargar la agenda en este momento.' : 'En este momento no hay horarios abiertos en línea.' }}
        Escríbenos y te damos la próxima cita disponible con el Dr. Fontecha.
      </p>
      <a :href="waLink" target="_blank" rel="noopener" @click="trackWaClick('ortopedia-agenda-sin-horarios')"
        class="inline-flex items-center justify-center gap-3 bg-[#152C77] hover:bg-[#DE1F27] text-white px-8 py-5 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest shadow-xl transition-all">
        💬 Agendar por WhatsApp
      </a>
    </div>

    <form v-else class="grid lg:grid-cols-2 gap-8 lg:gap-10" @submit.prevent="agendar" novalidate>
      <!-- Día y hora -->
      <div class="min-w-0 space-y-6">
        <div>
          <span class="block text-[10px] font-black uppercase tracking-widest text-[#152C77] dark:text-white mb-3">1 · Elige el día</span>
          <div class="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none]">
            <button v-for="d in dias" :key="d.fecha" type="button" @click="elegirDia(d.fecha)"
              class="shrink-0 w-20 py-3 rounded-2xl border-2 text-center transition-colors"
              :class="dia === d.fecha
                ? 'bg-[#152C77] border-[#152C77] text-white'
                : 'bg-white dark:bg-transparent border-slate-200 dark:border-white/15 text-[#152C77] dark:text-white hover:border-[#152C77]'"
              :aria-pressed="dia === d.fecha">
              <span class="block text-[10px] font-black uppercase">{{ fechaLarga(d.fecha, { weekday: 'short' }) }}</span>
              <span class="block text-2xl font-[1000] leading-tight">{{ fechaLarga(d.fecha, { day: 'numeric' }) }}</span>
              <span class="block text-[10px] font-bold uppercase">{{ fechaLarga(d.fecha, { month: 'short' }) }}</span>
            </button>
          </div>
        </div>
        <div>
          <span class="block text-[10px] font-black uppercase tracking-widest text-[#152C77] dark:text-white mb-3">2 · Elige la hora</span>
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
            <button v-for="h in horasDelDia" :key="h" type="button" @click="hora = h"
              class="h-12 rounded-xl border-2 font-black text-sm transition-colors"
              :class="hora === h
                ? 'bg-[#DE1F27] border-[#DE1F27] text-white'
                : 'bg-white dark:bg-transparent border-slate-200 dark:border-white/15 text-[#152C77] dark:text-white hover:border-[#152C77]'"
              :aria-pressed="hora === h">
              {{ horaBonita(h) }}
            </button>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-3">Valoración de 1 hora con el Dr. Pedro Fontecha en Pet Station, Chía.</p>
        </div>
      </div>

      <!-- Datos -->
      <div class="min-w-0 space-y-4">
        <span class="block text-[10px] font-black uppercase tracking-widest text-[#152C77] dark:text-white">3 · Tus datos</span>
        <div class="grid sm:grid-cols-2 gap-3">
          <input v-model="form.nombreMascota" placeholder="Nombre de la mascota" autocomplete="off" class="campo" />
          <select v-model="form.especie" class="campo" aria-label="Especie">
            <option value="CANINO">Perro</option>
            <option value="FELINO">Gato</option>
          </select>
          <input v-model="form.nombreTutor" placeholder="Tu nombre" autocomplete="given-name" class="campo" />
          <input v-model="form.apellidoTutor" placeholder="Tu apellido" autocomplete="family-name" class="campo" />
          <input v-model="form.emailTutor" placeholder="Tu correo" type="email" autocomplete="email" class="campo" />
          <input v-model="form.telefonoTutor" placeholder="Tu celular (10 dígitos)" type="tel" inputmode="numeric" autocomplete="tel-national" class="campo" />
        </div>
        <textarea v-model="form.motivo" rows="3" placeholder="¿Qué tiene tu mascota? Ej: cojea de la pata trasera derecha hace 2 semanas, el veterinario sospecha ligamento cruzado."
          class="campo resize-none"></textarea>

        <div v-if="CF_SITE_KEY !== 'PENDING'" class="flex justify-center">
          <CfTurnstile ref="turnstileRef" :site-key="CF_SITE_KEY" @verified="turnstileToken = $event" @error="turnstileToken = ''" @expired="turnstileToken = ''" />
        </div>

        <label class="flex items-start gap-3 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed cursor-pointer">
          <input type="checkbox" v-model="autorizoDatos" class="mt-0.5 w-4 h-4 accent-[#DE1F27] shrink-0" />
          <span>
            Autorizo a <strong>Pet Station</strong> el tratamiento de mis datos personales para la gestión de esta cita, según la
            <router-link to="/privacy" target="_blank" class="text-[#152C77] dark:text-blue-400 underline font-bold">Política de Tratamiento de Datos Personales</router-link>
            (Ley 1581 de 2012).
          </span>
        </label>

        <p v-if="error" class="text-sm font-bold text-[#DE1F27]" role="alert">{{ error }}</p>

        <button type="submit" :disabled="enviando || (CF_SITE_KEY !== 'PENDING' && !turnstileToken)"
          class="w-full bg-[#DE1F27] hover:bg-[#152C77] text-white py-5 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest shadow-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed">
          {{ enviando ? 'Agendando…' : hora ? `Agendar valoración · ${horaBonita(hora)}` : 'Agendar valoración' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.campo {
  width: 100%;
  background: white;
  padding: 0.95rem 1.1rem;
  border-radius: 1rem;
  border: 2px solid rgb(226 232 240);
  outline: none;
  font-weight: 600;
  color: rgb(30 41 59);
  transition: border-color 0.2s;
}
.dark .campo {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.12);
  color: white;
}
.campo:focus { border-color: #152c77; }
</style>
