<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import api from '@/api/axios';

const BASE = '/admin/marketing/wa-campanas';

// Lo que se propone al crear la primera campaña (la de ortopedia para tutores)
const TEXTO_ORTOPEDIA = `Hola 👋 Te escribimos de Pet Station Veterinaria.

Ya tenemos servicio de *ortopedia y traumatología* con el Dr. Pedro Fontecha, especialista con más de 20 años de experiencia internacional.

Atendemos rotura de ligamento cruzado (TPLO, TTA), luxación de rótula, problemas de cadera y fracturas en perros y gatos.

Si tu peludo cojea o tuvo una lesión, en nuestra página puedes ver los tratamientos y cotizar. 🐾`;

const PROPUESTA = {
    nombre: 'Ortopedia · tutores',
    plantilla: 'ortopedia_tutores_presentacion',
    idioma: 'es',
    imagenUrl: 'https://petstationvet.com/images/ortopedia/ortopedia-campana-whatsapp.jpg',
    texto: TEXTO_ORTOPEDIA,
};

const campanas = ref([]);
const sel = ref(null);          // detalle de la campaña abierta
const cargando = ref(false);
const error = ref('');
const aviso = ref('');

const form = reactive({ nombre: '', plantilla: '', idioma: 'es', imagenUrl: '', texto: '' });
const editando = ref(false);    // formulario abierto (nueva o editar)
const guardando = ref(false);

const subiendo = ref(false);
const soloColombia = ref(true);   // los números de otros países quedan por fuera
const carga = ref(null);        // resumen de la última lista subida
const verAyudaLista = ref(false);

const telPrueba = ref('');
const probando = ref(false);
const prueba = ref(null);

const tamanoOla = ref(1000);
const lanzando = ref(false);

const vistaLista = ref('respuestas');
const filas = ref([]);
const cargandoFilas = ref(false);

let timer = null;

const msg = (e, porDefecto) => e?.response?.data?.message || porDefecto;

const cargarLista = async () => {
    try {
        const { data } = await api.get(BASE);
        campanas.value = data;
    } catch (e) {
        error.value = msg(e, 'No se pudieron cargar las campañas.');
    }
};

const abrir = async (id, silencioso = false) => {
    if (!silencioso) { cargando.value = true; carga.value = null; prueba.value = null; error.value = ''; aviso.value = ''; }
    try {
        const { data } = await api.get(`${BASE}/${id}`);
        sel.value = data;
        editando.value = false;
        programarRefresco();
        if (!silencioso && vistaLista.value !== 'respuestas' && vistaLista.value !== 'bajas') verFilas(vistaLista.value);
    } catch (e) {
        error.value = msg(e, 'No se pudo abrir la campaña.');
    } finally {
        cargando.value = false;
    }
};

const cerrar = () => { sel.value = null; editando.value = false; detenerRefresco(); cargarLista(); };

const nueva = () => {
    Object.assign(form, campanas.value.length ? { nombre: '', plantilla: '', idioma: 'es', imagenUrl: '', texto: '' } : PROPUESTA);
    sel.value = null;
    editando.value = true;
    error.value = '';
};

const usarPropuesta = () => Object.assign(form, PROPUESTA);

const editar = () => {
    Object.assign(form, {
        nombre: sel.value.nombre, plantilla: sel.value.plantilla, idioma: sel.value.idioma,
        imagenUrl: sel.value.imagenUrl || '', texto: sel.value.texto || '',
    });
    editando.value = true;
};

const guardar = async () => {
    guardando.value = true;
    error.value = '';
    try {
        const { data } = sel.value
            ? await api.put(`${BASE}/${sel.value.id}`, { ...form })
            : await api.post(BASE, { ...form });
        sel.value = data;
        editando.value = false;
        await cargarLista();
    } catch (e) {
        error.value = msg(e, 'No se pudo guardar.');
    } finally {
        guardando.value = false;
    }
};

const subirLista = async (ev) => {
    const archivo = ev.target.files?.[0];
    ev.target.value = '';
    if (!archivo) return;
    if (sel.value.total > 0 && !confirm(`Esta campaña ya tiene ${sel.value.total} contactos. ¿Reemplazarlos por los de "${archivo.name}"?`)) return;
    subiendo.value = true;
    error.value = '';
    carga.value = null;
    try {
        const fd = new FormData();
        fd.append('archivo', archivo);
        fd.append('soloColombia', soloColombia.value);
        const { data } = await api.post(`${BASE}/${sel.value.id}/contactos`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        carga.value = data;
        await abrir(sel.value.id, true);
    } catch (e) {
        error.value = msg(e, 'No se pudo leer el archivo.');
    } finally {
        subiendo.value = false;
    }
};

const enviarPrueba = async () => {
    probando.value = true;
    prueba.value = null;
    error.value = '';
    try {
        const { data } = await api.post(`${BASE}/${sel.value.id}/prueba`, { telefono: telPrueba.value });
        prueba.value = data;
    } catch (e) {
        error.value = msg(e, 'No se pudo enviar la prueba.');
    } finally {
        probando.value = false;
    }
};

const enviarOla = async () => {
    const n = Math.min(Number(tamanoOla.value) || 0, sel.value.pendientes);
    if (n < 1) return;
    if (!confirm(`Se van a enviar ${n.toLocaleString('es-CO')} mensajes de "${sel.value.plantilla}" desde la línea de la API. Meta cobra cada uno entregado. ¿Enviar la ola?`)) return;
    lanzando.value = true;
    error.value = '';
    try {
        const { data } = await api.post(`${BASE}/${sel.value.id}/ola`, { cantidad: n });
        sel.value = data;
        aviso.value = 'Ola en curso. Puedes cerrar esta pantalla: el servidor sigue enviando.';
        programarRefresco();
    } catch (e) {
        error.value = msg(e, 'No se pudo iniciar la ola.');
    } finally {
        lanzando.value = false;
    }
};

const pausar = async () => {
    try {
        const { data } = await api.post(`${BASE}/${sel.value.id}/pausar`);
        sel.value = data;
        aviso.value = 'Se detiene después del mensaje que está saliendo.';
    } catch (e) {
        error.value = msg(e, 'No se pudo pausar.');
    }
};

const verFilas = async (vista) => {
    vistaLista.value = vista;
    if (vista === 'respuestas' || vista === 'bajas') return;
    cargandoFilas.value = true;
    try {
        const { data } = await api.get(`${BASE}/${sel.value.id}/contactos`, { params: { estado: vista } });
        filas.value = data;
    } catch (e) {
        filas.value = [];
    } finally {
        cargandoFilas.value = false;
    }
};

// La lista se cambia mientras no le haya llegado a nadie (una ola frenada por token o plantilla no cuenta)
const puedeCambiarLista = computed(() => sel.value && sel.value.estado !== 'ENVIANDO'
    && (sel.value.estado === 'BORRADOR' || sel.value.pendientes === sel.value.total));

const filasVisibles = computed(() => {
    if (!sel.value) return [];
    if (vistaLista.value === 'respuestas') return sel.value.respuestas || [];
    if (vistaLista.value === 'bajas') return sel.value.bajasLista || [];
    return filas.value;
});

// Mientras envía se refresca cada 5 s; después, cada 30 s para ir viendo entregas y respuestas
const programarRefresco = () => {
    detenerRefresco();
    if (!sel.value) return;
    const cada = sel.value.estado === 'ENVIANDO' ? 5000 : 30000;
    timer = setTimeout(() => sel.value && abrir(sel.value.id, true), cada);
};
const detenerRefresco = () => { if (timer) clearTimeout(timer); timer = null; };

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const num = (n) => (n ?? 0).toLocaleString('es-CO');
const fecha = (d) => d ? new Date(d).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
const telBonito = (t) => t?.startsWith('57') && t.length === 12 ? `${t.slice(2, 5)} ${t.slice(5, 8)} ${t.slice(8)}` : `+${t}`;

const ESTADOS = {
    BORRADOR: { txt: 'Sin enviar', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300' },
    ENVIANDO: { txt: 'Enviando…', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300' },
    PAUSADA: { txt: 'En pausa', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' },
    TERMINADA: { txt: 'Terminada', cls: 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300' },
};

const ESTADO_CONTACTO = { PENDIENTE: 'Pendiente', ENVIADO: 'Enviado', ENTREGADO: 'Entregado', LEIDO: 'Leído', FALLO: 'Falló', OMITIDO: 'Omitido' };

onMounted(cargarLista);
onBeforeUnmount(detenerRefresco);
</script>

<template>
<div class="space-y-6 max-w-4xl">

    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">Plantillas aprobadas, por olas, desde la línea de la API</p>
            <p class="text-2xl font-[1000] uppercase italic dark:text-white">
                Campañas <span class="text-[#DE1F27]">WhatsApp</span>
            </p>
        </div>
        <div class="flex gap-2 self-start sm:self-auto">
            <button v-if="sel || editando" @click="cerrar"
                class="px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-2xl">
                ← Campañas
            </button>
            <button v-if="!editando" @click="nueva"
                class="px-4 py-2 bg-[#152C77] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-[#DE1F27] transition-colors">
                + Nueva campaña
            </button>
        </div>
    </div>

    <p v-if="error" class="text-[12px] font-bold text-[#DE1F27] bg-red-50 dark:bg-red-500/10 rounded-2xl px-4 py-3">{{ error }}</p>

    <!-- ── FORMULARIO (nueva / editar) ── -->
    <div v-if="editando" class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 md:p-6 space-y-4">
        <div class="flex items-center justify-between gap-3">
            <p class="text-sm font-black dark:text-white">{{ sel ? 'Editar campaña' : 'Nueva campaña' }}</p>
            <button v-if="!sel" @click="usarPropuesta" class="text-[11px] font-bold text-[#152C77] dark:text-blue-300 underline">Usar la de ortopedia</button>
        </div>

        <label class="block">
            <span class="text-[11px] font-black text-slate-600 dark:text-slate-300">Nombre (solo para ustedes)</span>
            <input v-model="form.nombre" class="mt-1 w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-[13px] dark:text-white focus:border-[#152C77] outline-none transition-all" placeholder="Ortopedia · tutores" />
        </label>

        <div class="grid gap-4 md:grid-cols-[1fr_120px]">
            <label class="block">
                <span class="text-[11px] font-black text-slate-600 dark:text-slate-300">Nombre de la plantilla en WhatsApp Manager</span>
                <input v-model="form.plantilla" :disabled="sel && sel.estado !== 'BORRADOR'" class="mt-1 w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-[13px] dark:text-white focus:border-[#152C77] outline-none transition-all font-mono" placeholder="ortopedia_tutores_presentacion" />
            </label>
            <label class="block">
                <span class="text-[11px] font-black text-slate-600 dark:text-slate-300">Idioma</span>
                <input v-model="form.idioma" class="mt-1 w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-[13px] dark:text-white focus:border-[#152C77] outline-none transition-all font-mono" placeholder="es" />
            </label>
        </div>

        <label class="block">
            <span class="text-[11px] font-black text-slate-600 dark:text-slate-300">Imagen del encabezado (si la plantilla tiene imagen)</span>
            <input v-model="form.imagenUrl" class="mt-1 w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-[13px] dark:text-white focus:border-[#152C77] outline-none transition-all" placeholder="https://petstationvet.com/images/…" />
            <img v-if="form.imagenUrl?.startsWith('https://')" :src="form.imagenUrl" alt="" class="mt-2 h-28 rounded-xl object-cover border border-slate-200 dark:border-white/10" />
        </label>

        <label class="block">
            <span class="text-[11px] font-black text-slate-600 dark:text-slate-300">Texto de la plantilla</span>
            <span class="block text-[11px] text-slate-500 dark:text-slate-400">Cópielo igual al aprobado. No cambia lo que se envía: sirve para que el chat y el agente sepan qué le llegó a cada persona.</span>
            <textarea v-model="form.texto" rows="9" class="mt-1 w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-[13px] dark:text-white focus:border-[#152C77] outline-none transition-all leading-relaxed"></textarea>
        </label>

        <div class="flex gap-2">
            <button @click="guardar" :disabled="guardando"
                class="px-5 py-3 bg-[#152C77] text-white text-[11px] font-black uppercase tracking-widest rounded-2xl disabled:opacity-40">
                {{ guardando ? 'Guardando…' : 'Guardar' }}
            </button>
            <button @click="sel ? (editando = false) : cerrar()"
                class="px-5 py-3 text-slate-500 text-[11px] font-black uppercase tracking-widest rounded-2xl">Cancelar</button>
        </div>
    </div>

    <!-- ── LISTA DE CAMPAÑAS ── -->
    <div v-else-if="!sel" class="space-y-3">
        <div v-if="!campanas.length" class="bg-white dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/20 rounded-[2rem] p-8 text-center space-y-2">
            <p class="text-sm font-black dark:text-white">Todavía no hay campañas</p>
            <p class="text-[12px] text-slate-500 dark:text-slate-400">Primero cree y haga aprobar la plantilla en WhatsApp Manager. Después cree la campaña aquí, suba la lista y envíe una prueba.</p>
        </div>
        <button v-for="c in campanas" :key="c.id" @click="abrir(c.id)"
            class="w-full text-left bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 hover:border-[#152C77]/40 transition-colors">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-[15px] font-black dark:text-white">{{ c.nombre }}</p>
                <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider" :class="ESTADOS[c.estado]?.cls">{{ ESTADOS[c.estado]?.txt }}</span>
            </div>
            <p class="text-[11px] font-mono text-slate-400 mt-1">{{ c.plantilla }}</p>
            <div class="mt-3 h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                <div class="h-full bg-[#152C77] dark:bg-blue-400" :style="{ width: pct(c.enviados + c.fallidos + c.omitidos, c.total) + '%' }"></div>
            </div>
            <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-2">
                {{ num(c.enviados) }} de {{ num(c.total) }} enviados · {{ num(c.leidos) }} leídos · {{ num(c.respondieron) }} respondieron · {{ num(c.bajas) }} bajas
            </p>
        </button>
    </div>

    <!-- ── DETALLE ── -->
    <div v-else class="space-y-5">
        <div v-if="cargando" class="text-center py-8">
            <div class="w-6 h-6 border-2 border-[#152C77] border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>

        <!-- Cabecera de la campaña -->
        <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 md:p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="min-w-0">
                    <p class="text-lg font-black dark:text-white">{{ sel.nombre }}</p>
                    <p class="text-[12px] font-mono text-slate-400 break-all">{{ sel.plantilla }} · {{ sel.idioma }}</p>
                </div>
                <div class="flex items-center gap-2">
                    <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider" :class="ESTADOS[sel.estado]?.cls">{{ ESTADOS[sel.estado]?.txt }}</span>
                    <button v-if="sel.estado !== 'ENVIANDO'" @click="editar" class="text-[11px] font-bold text-[#152C77] dark:text-blue-300 underline">Editar</button>
                </div>
            </div>
            <div v-if="sel.motivoPausa" class="mt-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-4 py-3">
                <p class="text-[12px] font-black text-amber-800 dark:text-amber-300">Se detuvo</p>
                <p class="text-[12px] text-amber-800 dark:text-amber-200 break-words">{{ sel.motivoPausa }}</p>
            </div>
            <p v-if="aviso" class="mt-3 text-[12px] font-bold text-blue-700 dark:text-blue-300">{{ aviso }}</p>
        </div>

        <!-- 1. Lista -->
        <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 md:p-6 space-y-4">
            <div class="flex items-center justify-between gap-3">
                <p class="text-sm font-black dark:text-white">1 · Lista de contactos</p>
                <button @click="verAyudaLista = !verAyudaLista" class="text-[11px] font-bold text-[#152C77] dark:text-blue-300 underline">¿Cómo saco los contactos de la tienda?</button>
            </div>

            <div v-if="verAyudaLista" class="rounded-2xl bg-slate-50 dark:bg-black/30 p-4 text-[12px] text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                <p>WhatsApp Business no exporta los chats como lista: se exportan los <b>contactos guardados en el celular</b> de la tienda.</p>
                <p><b>Android (contactos de Google):</b> en el computador entre a contacts.google.com con la cuenta del celular → Exportar → CSV de Google. Suba ese archivo.</p>
                <p><b>iPhone:</b> en el computador entre a icloud.com → Contactos → seleccione todos → Exportar vCard. Suba el .vcf.</p>
                <p><b>Excel:</b> también sirve uno con una columna de celular y, si hay, una de nombre.</p>
                <p>Los números que no hayan escrito nunca o que no tengan WhatsApp van a salir como “falló” y Meta no los cobra.</p>
            </div>

            <p class="text-[12px] text-slate-500 dark:text-slate-400" v-if="sel.total">
                <b class="text-slate-700 dark:text-white">{{ num(sel.total) }}</b> contactos listos de <span class="font-mono">{{ sel.archivo }}</span>.
                Quedaron por fuera {{ num(sel.cargaDuplicados) }} repetidos, {{ num(sel.cargaInvalidos) }} que no son celulares,<template v-if="sel.cargaExtranjeros"> {{ num(sel.cargaExtranjeros) }} de otros países,</template> y {{ num(sel.cargaExcluidos) }} que pidieron no recibir mensajes.
            </p>

            <label v-if="puedeCambiarLista" class="flex items-start gap-3 cursor-pointer select-none">
                <input type="checkbox" v-model="soloColombia" class="mt-0.5 w-4 h-4 accent-[#152C77]" />
                <span>
                    <span class="block text-[12px] font-black text-slate-700 dark:text-white">Solo celulares de Colombia</span>
                    <span class="block text-[11px] text-slate-500 dark:text-slate-400">Los números de otros países quedan por fuera (Meta los cobra a otra tarifa y el servicio es en Chía). Se muestran en el resumen.</span>
                </span>
            </label>

            <label v-if="puedeCambiarLista"
                class="block rounded-2xl border border-dashed border-slate-300 dark:border-white/20 p-5 text-center cursor-pointer hover:border-[#152C77]/50"
                :class="subiendo ? 'opacity-50 pointer-events-none' : ''">
                <span class="block text-[13px] font-black dark:text-white">{{ subiendo ? 'Leyendo el archivo…' : (sel.total ? 'Reemplazar la lista' : 'Subir la lista') }}</span>
                <span class="block text-[11px] text-slate-500 dark:text-slate-400 mt-1">.vcf, .csv o .xlsx</span>
                <input type="file" accept=".vcf,.csv,.xlsx,.xls,.txt" class="hidden" :disabled="subiendo" @change="subirLista" />
            </label>
            <p v-else class="text-[11px] text-slate-400">La campaña ya empezó: la lista no se puede cambiar. Para otra lista, cree otra campaña.</p>

            <div v-if="carga" class="rounded-2xl bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 p-4 space-y-2">
                <p class="text-[12px] font-black text-green-800 dark:text-green-300">✅ {{ num(carga.validos) }} celulares listos para enviar</p>
                <p class="text-[12px] text-green-800 dark:text-green-200">
                    {{ num(carga.duplicados) }} repetidos · {{ num(carga.invalidos) }} no son celulares<template v-if="carga.extranjeros"> · {{ num(carga.extranjeros) }} de otros países</template> · {{ num(carga.excluidos) }} pidieron no recibir mensajes
                </p>
                <p v-if="carga.ejemplosInvalidos?.length" class="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                    Ejemplos que no se tomaron: {{ carga.ejemplosInvalidos.join(' · ') }}
                </p>
                <p v-if="carga.ejemplosExtranjeros?.length" class="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                    De otros países (no se tomaron): {{ carga.ejemplosExtranjeros.join(' · ') }}
                </p>
                <div class="text-[11px] text-slate-600 dark:text-slate-300">
                    <p class="font-black">Así quedaron los primeros:</p>
                    <p v-for="m in carga.muestra" :key="m.telefono" class="font-mono">{{ telBonito(m.telefono) }} <span class="font-sans">{{ m.nombre }}</span></p>
                </div>
            </div>
        </div>

        <!-- 2. Prueba -->
        <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 md:p-6 space-y-3">
            <p class="text-sm font-black dark:text-white">2 · Prueba</p>
            <p class="text-[12px] text-slate-500 dark:text-slate-400">Mándesela a su celular y revise la imagen, el texto y los botones antes de la primera ola.</p>
            <div class="flex flex-col sm:flex-row gap-2">
                <input v-model="telPrueba" inputmode="tel" placeholder="300 123 4567" class="mt-1 w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-[13px] dark:text-white focus:border-[#152C77] outline-none transition-all sm:max-w-[220px] !mt-0" />
                <button @click="enviarPrueba" :disabled="probando || !telPrueba"
                    class="px-5 py-3 bg-[#152C77] text-white text-[11px] font-black uppercase tracking-widest rounded-2xl disabled:opacity-40">
                    {{ probando ? 'Enviando…' : 'Enviar prueba' }}
                </button>
            </div>
            <div v-if="prueba" class="rounded-2xl px-4 py-3 text-[12px]"
                :class="prueba.ok ? 'bg-green-50 dark:bg-green-500/10 text-green-800 dark:text-green-300' : 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300'">
                <p class="font-black">{{ prueba.ok ? '✅ WhatsApp la aceptó. Revise su celular.' : `No salió (${prueba.errorCodigo})` }}</p>
                <p v-if="!prueba.ok && prueba.explicacion">{{ prueba.explicacion }}</p>
                <p v-if="!prueba.ok" class="text-[11px] opacity-80 break-words">{{ prueba.error }}</p>
            </div>
        </div>

        <!-- 3. Envío -->
        <div class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 md:p-6 space-y-4">
            <p class="text-sm font-black dark:text-white">3 · Envío por olas</p>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-[#152C77] dark:text-white">{{ num(sel.enviados) }}</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">Enviados de {{ num(sel.total) }}</p></div>
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-[#152C77] dark:text-white">{{ pct(sel.entregados, sel.enviados) }}%</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">{{ num(sel.entregados) }} entregados</p></div>
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-[#152C77] dark:text-white">{{ pct(sel.leidos, sel.entregados) }}%</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">{{ num(sel.leidos) }} leídos</p></div>
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-green-600">{{ num(sel.respondieron) }}</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">Respondieron</p></div>
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-amber-500">{{ num(sel.pendientes) }}</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">Pendientes</p></div>
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-[#DE1F27]">{{ num(sel.fallidos) }}</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">Fallaron</p></div>
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-slate-500">{{ num(sel.bajas) }}</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">Pidieron baja</p></div>
                <div class="bg-slate-50 dark:bg-black/30 rounded-2xl px-3 py-3 text-center"><p class="text-xl md:text-2xl font-[1000] leading-none text-slate-400">{{ num(sel.omitidos) }}</p><p class="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1.5">Omitidos</p></div>
            </div>

            <div v-if="sel.total" class="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                <div class="h-full bg-[#152C77] dark:bg-blue-400 transition-all" :style="{ width: pct(sel.enviados + sel.fallidos + sel.omitidos, sel.total) + '%' }"></div>
            </div>

            <div class="rounded-2xl bg-slate-50 dark:bg-black/30 p-4 text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Antes de cada ola revise en <b>WhatsApp Manager → Información general</b> que la calidad de la línea siga en verde y cuántos mensajes al día permite.
                Si pasa a amarillo, espere unos días. La campaña se pausa sola si Meta rechaza la plantilla, frena por spam o falla el token.
            </div>

            <div v-if="sel.estado === 'ENVIANDO'" class="flex flex-wrap items-center gap-3">
                <div class="w-5 h-5 border-2 border-[#152C77] border-t-transparent rounded-full animate-spin"></div>
                <p class="text-[12px] font-bold text-slate-600 dark:text-slate-300">Enviando… (unos 4 por segundo)</p>
                <button @click="pausar" class="px-5 py-3 bg-amber-500 text-white text-[11px] font-black uppercase tracking-widest rounded-2xl">Pausar</button>
            </div>
            <div v-else-if="sel.pendientes > 0" class="flex flex-col sm:flex-row sm:items-end gap-2">
                <label class="block">
                    <span class="text-[11px] font-black text-slate-600 dark:text-slate-300">Mensajes en esta ola</span>
                    <input v-model.number="tamanoOla" type="number" min="1" :max="sel.pendientes" class="mt-1 w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-[13px] dark:text-white focus:border-[#152C77] outline-none transition-all sm:w-[160px]" />
                </label>
                <button @click="enviarOla" :disabled="lanzando || !sel.total"
                    class="px-5 py-3 bg-[#DE1F27] text-white text-[11px] font-black uppercase tracking-widest rounded-2xl disabled:opacity-40">
                    {{ lanzando ? 'Iniciando…' : `Enviar ola de ${num(Math.min(tamanoOla || 0, sel.pendientes))}` }}
                </button>
            </div>
            <p v-else-if="sel.total" class="text-[12px] font-bold text-green-700 dark:text-green-400">✅ Ya se le envió a toda la lista.</p>
        </div>

        <!-- Errores -->
        <div v-if="sel.errores?.length" class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 md:p-6 space-y-3">
            <p class="text-sm font-black dark:text-white">Por qué fallaron</p>
            <div v-for="e in sel.errores" :key="e.codigo" class="flex gap-3 items-start border-t border-slate-100 dark:border-white/10 pt-3 first:border-0 first:pt-0">
                <span class="shrink-0 min-w-[3rem] text-right text-lg font-[1000] text-[#DE1F27]">{{ num(e.cantidad) }}</span>
                <div class="min-w-0">
                    <p class="text-[12px] font-bold text-slate-700 dark:text-slate-200">{{ e.explicacion || e.detalle }}</p>
                    <p class="text-[11px] font-mono text-slate-400 break-words">{{ e.codigo }} · {{ e.detalle }}</p>
                </div>
            </div>
        </div>

        <!-- Personas -->
        <div v-if="sel.enviados || sel.fallidos" class="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] p-5 md:p-6 space-y-3">
            <div class="flex flex-wrap gap-2">
                <button v-for="v in [['respuestas', 'Respondieron'], ['bajas', 'Bajas'], ['FALLO', 'Fallaron'], ['LEIDO', 'Leyeron'], ['OMITIDO', 'Omitidos']]" :key="v[0]"
                    @click="verFilas(v[0])"
                    :class="vistaLista === v[0] ? 'bg-[#152C77] text-white' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500'"
                    class="px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-2xl">
                    {{ v[1] }}
                </button>
            </div>
            <p class="text-[11px] text-slate-500 dark:text-slate-400" v-if="vistaLista === 'respuestas'">Las respuestas llegan al chat de WhatsApp del panel; el agente da la información de ortopedia y manda las cotizaciones al 320 822 1778.</p>
            <div v-if="cargandoFilas" class="text-center py-6">
                <div class="w-6 h-6 border-2 border-[#152C77] border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
            <div v-else class="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-white/10">
                <div v-for="f in filasVisibles" :key="f.telefono + (f.enviadoEn || '')" class="py-2 flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                    <div class="sm:w-48 shrink-0">
                        <router-link :to="`/admin/whatsapp?tel=${f.telefono}`" class="text-[12px] font-mono font-bold text-[#152C77] dark:text-blue-300">{{ telBonito(f.telefono) }}</router-link>
                        <p class="text-[11px] text-slate-500 truncate">{{ f.nombre || 'Sin nombre' }}</p>
                    </div>
                    <div class="min-w-0 text-[12px] text-slate-600 dark:text-slate-300">
                        <p v-if="vistaLista === 'respuestas'">“{{ f.respuesta }}” <span class="text-slate-400 text-[11px]">· {{ fecha(f.respondioEn) }}</span></p>
                        <p v-else-if="vistaLista === 'bajas'">{{ fecha(f.bajaEn) }}</p>
                        <p v-else-if="f.estado === 'FALLO' || f.estado === 'OMITIDO'" class="break-words">{{ f.explicacion || f.error }}</p>
                        <p v-else>{{ ESTADO_CONTACTO[f.estado] }} · {{ fecha(f.enviadoEn) }}</p>
                    </div>
                </div>
                <p v-if="!filasVisibles.length" class="text-[12px] text-slate-400 text-center py-6">Nadie todavía.</p>
            </div>
        </div>
    </div>
</div>
</template>
