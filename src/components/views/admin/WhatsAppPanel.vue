<template>
  <div class="wa-panel" :class="{ 'sidebar-open': sidebarOpen, 'chat-open': !!conversacionActual }">

    <!-- ── SIDEBAR: lista de conversaciones ─────────────────────────── -->
    <aside class="wa-sidebar">
      <div class="wa-sidebar-header">
        <div class="flex items-center gap-3">
          <img src="/images/logo-pet-station.png" class="w-8 h-8 rounded-full object-cover" alt="logo" />
          <span class="font-bold text-sm text-white">Pet Station</span>
        </div>
        <div class="flex gap-2">
          <span v-if="totalSinLeer > 0" class="bg-[#de1f27] text-white text-[10px] font-black px-2 py-0.5 rounded-full">
            {{ totalSinLeer }}
          </span>
          <button @click="clicAvisos" :title="tituloAvisos" class="text-white/60 hover:text-white text-sm leading-none">
            {{ avisos === 'activos' ? '🔔' : '🔕' }}
          </button>
          <button @click="cargarConversaciones" title="Actualizar" class="text-white/60 hover:text-white">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          </button>
        </div>
      </div>

      <!-- Buscador -->
      <div class="px-3 py-2 bg-white border-b border-slate-100">
        <input v-model="busqueda" placeholder="Buscar conversación..."
          class="w-full bg-slate-100 text-slate-800 text-sm rounded-lg px-3 py-2 outline-none placeholder-slate-400" />
      </div>

      <!-- Lista -->
      <div class="wa-conv-list">
        <div v-if="conversacionesFiltradas.length === 0" class="p-6 text-center text-slate-400 text-sm">
          Sin conversaciones
        </div>
        <button v-for="conv in conversacionesFiltradas" :key="conv.telefono"
          @click="abrirConversacion(conv)"
          class="wa-conv-item"
          :class="{ active: conversacionActual?.telefono === conv.telefono }">
          <!-- Avatar -->
          <div class="wa-avatar" :class="conv.modo === 'HUMAN' ? 'bg-[#152c77]' : 'bg-[#de1f27]'">
            {{ iniciales(conv.nombre || conv.telefono) }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex justify-between items-start">
              <span class="font-semibold text-sm text-slate-800 truncate">{{ conv.nombre || formatTel(conv.telefono) }}</span>
              <span class="text-[10px] text-slate-400 shrink-0 ml-1">{{ formatHora(conv.ultimoMensajeTs) }}</span>
            </div>
            <div class="flex justify-between items-center mt-0.5">
              <p class="text-xs text-slate-500 truncate">
                <span v-if="conv.ultimoMensajeDireccion === 'OUTBOUND'" class="text-[#de1f27] mr-1">✓✓</span>
                {{ resumeMensaje(conv) }}
              </p>
              <div class="flex items-center gap-1 shrink-0">
                <span v-if="conv.borradorPendiente" title="Respuesta del agente esperando aprobación"
                  class="bg-purple-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">🤖 Aprobar</span>
                <span v-if="!conv.ventanaAbierta" title="Ventana cerrada" class="text-[10px]">🔒</span>
                <span v-if="conv.modo === 'HUMAN'" title="Asesor activo" class="text-[10px]">👤</span>
                <span v-if="conv.sinLeer > 0"
                  class="bg-[#de1f27] text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                  {{ conv.sinLeer }}
                </span>
              </div>
            </div>
          </div>
        </button>
      </div>
    </aside>

    <!-- ── PERFIL LATERAL ────────────────────────────────────────────── -->
    <aside v-if="perfilAbierto && conversacionActual" class="wa-perfil">
      <div class="wa-perfil-header">
        <button @click="perfilAbierto = false" class="text-white/60 hover:text-white text-lg">✕</button>
        <span class="text-white font-bold text-sm ml-3">Perfil del contacto</span>
      </div>
      <div class="wa-perfil-body">
        <!-- Avatar grande -->
        <div class="flex flex-col items-center py-6 gap-2">
          <div class="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white"
            :class="conversacionActual.modo === 'HUMAN' ? 'bg-[#152c77]' : 'bg-[#de1f27]'">
            {{ iniciales(conversacionActual.nombre || conversacionActual.telefono) }}
          </div>
          <p class="text-slate-800 font-bold text-base mt-1">{{ conversacionActual.nombre || 'Sin nombre' }}</p>
          <p class="text-slate-500 text-sm">{{ formatTel(conversacionActual.telefono) }}</p>
        </div>
        <!-- Info -->
        <div class="px-4 space-y-3">
          <div class="wa-perfil-row">
            <span class="text-slate-400 text-xs">Modo</span>
            <span class="text-slate-700 text-sm">{{ conversacionActual.modo === 'HUMAN' ? `👤 Asesor: ${conversacionActual.asesor}` : '🤖 Bot activo' }}</span>
          </div>
          <div class="wa-perfil-row">
            <span class="text-slate-400 text-xs">Ventana</span>
            <span class="text-sm" :class="conversacionActual.ventanaAbierta ? 'text-[#de1f27]' : 'text-orange-400'">
              {{ conversacionActual.ventanaAbierta ? '✅ Abierta (24h)' : '🔒 Cerrada' }}
            </span>
          </div>
        </div>
        <!-- Fotos compartidas -->
        <div class="px-4 mt-5">
          <p class="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Fotos compartidas</p>
          <div class="grid grid-cols-3 gap-1">
            <div v-if="fotosCompartidas.length === 0" class="col-span-3 text-slate-400 text-xs py-4 text-center">
              Sin fotos
            </div>
            <template v-for="m in fotosCompartidas" :key="m.id">
              <img v-if="mediaUrl(m.mediaId, m.mediaMime)"
                :src="mediaUrl(m.mediaId, m.mediaMime)"
                class="w-full aspect-square object-cover rounded cursor-pointer hover:opacity-80"
                @click="verImagen(m.mediaId)" />
              <div v-else class="w-full aspect-square rounded bg-slate-100 flex items-center justify-center text-lg">📷</div>
            </template>
          </div>
        </div>
      </div>
    </aside>

    <!-- ── CHAT: conversación activa ─────────────────────────────────── -->
    <main class="wa-chat" :class="{ 'hidden md:flex': !conversacionActual }">

      <!-- Sin conversación seleccionada -->
      <div v-if="!conversacionActual" class="wa-empty">
        <div class="text-center space-y-3">
          <div class="text-6xl">💬</div>
          <p class="text-slate-400 text-sm">Selecciona una conversación</p>
        </div>
      </div>

      <template v-else>
        <!-- Header del chat -->
        <div class="wa-chat-header">
          <button class="md:hidden mr-2 text-white text-xl leading-none" @click="conversacionActual = null">←</button>
          <div class="wa-avatar-sm cursor-pointer" :class="conversacionActual.modo === 'HUMAN' ? 'bg-[#152c77]' : 'bg-[#de1f27]'"
            @click="perfilAbierto = !perfilAbierto">
            {{ iniciales(conversacionActual.nombre || conversacionActual.telefono) }}
          </div>
          <div class="flex-1 min-w-0 cursor-pointer" @click="perfilAbierto = !perfilAbierto">
            <p class="font-bold text-sm text-white truncate">{{ conversacionActual.nombre || formatTel(conversacionActual.telefono) }}</p>
            <p class="text-xs text-white/50 truncate">{{ formatTel(conversacionActual.telefono) }} ·
              <span :class="conversacionActual.modo === 'HUMAN' ? 'text-blue-200' : 'text-[#de1f27]'">
                {{ conversacionActual.soloPlantillas ? 'Solo plantillas, aún no ha escrito' : conversacionActual.modo === 'HUMAN' ? `Asesor: ${conversacionActual.asesor}` : 'Bot activo' }}
              </span>
              <span v-if="!conversacionActual.ventanaAbierta" class="text-orange-400 ml-1">· 🔒</span>
            </p>
          </div>
          <!-- Acciones -->
          <div v-if="!conversacionActual.soloPlantillas" class="flex gap-2 shrink-0">
            <button v-if="conversacionActual.modo === 'BOT'" @click="tomarControl"
              class="wa-btn-action bg-[#152c77] hover:bg-[#0c1a3a]">
              👤 Tomar
            </button>
            <template v-else>
              <button @click="devolverIA"
                class="wa-btn-action bg-purple-700 hover:bg-purple-900">
                🤖 Devolver a IA
              </button>
              <button @click="resolver"
                class="wa-btn-action bg-[#de1f27] hover:bg-[#b01920]">
                ✅ Resolver
              </button>
            </template>
          </div>
        </div>

        <!-- Resumen: qué pasa en la conversación sin tener que leerla toda -->
        <div v-if="resumen.texto || resumen.cargando || resumen.error" class="wa-resumen">
          <div class="flex items-center justify-between gap-2 mb-1">
            <button class="text-[11px] font-bold uppercase tracking-wider text-[#152c77] flex items-center gap-1" @click="resumen.abierto = !resumen.abierto">
              📝 Resumen <span class="text-slate-400">{{ resumen.abierto ? '▲' : '▼' }}</span>
            </button>
            <button v-if="!resumen.cargando" class="text-[11px] text-slate-400 hover:text-[#152c77]" @click="cargarResumen(conversacionActual.telefono, true)">↻ Actualizar</button>
          </div>
          <template v-if="resumen.abierto">
            <p v-if="resumen.cargando" class="text-xs text-slate-400">Leyendo la conversación…</p>
            <p v-else-if="resumen.error" class="text-xs text-red-500">{{ resumen.error }}</p>
            <div v-else class="space-y-0.5">
              <p v-for="(linea, i) in resumen.texto.split('\n').filter(l => l.trim())" :key="i" class="text-xs text-slate-700 leading-snug">
                <template v-if="linea.includes(':')"><b>{{ linea.slice(0, linea.indexOf(':') + 1) }}</b>{{ linea.slice(linea.indexOf(':') + 1) }}</template>
                <template v-else>{{ linea }}</template>
              </p>
            </div>
          </template>
        </div>

        <!-- Botón "ir al final" -->
        <button v-if="!atBottom" @click="scrollAbajo(true)"
          class="wa-scroll-bottom">
          ↓
        </button>

        <!-- Mensajes -->
        <div ref="chatBody" class="wa-messages" @scroll="onScroll">
          <div v-if="cargandoMensajes" class="text-center py-4 text-slate-400 text-sm">Cargando...</div>
          <template v-else>
            <div v-for="m in mensajes" :key="m.id" class="wa-msg-wrapper" :class="m.direccion === 'OUTBOUND' ? 'outbound' : 'inbound'">
              <div class="wa-bubble" :class="m.direccion === 'OUTBOUND' ? 'outbound' : 'inbound'" :data-wamid="m.wamid">
                <!-- Mensaje citado (dentro del bubble) -->
                <div v-if="m.contextoWamid && getMsgByWamid(m.contextoWamid)" class="wa-quote" @click.stop="scrollToMsg(m.contextoWamid)">
                  <p class="text-[10px] text-[#de1f27] font-bold mb-0.5">{{ getMsgByWamid(m.contextoWamid)?.direccion === 'OUTBOUND' ? 'Tú' : (conversacionActual.nombre || formatTel(conversacionActual.telefono)) }}</p>
                  <p class="text-[11px] text-white/70 truncate">{{ getMsgByWamid(m.contextoWamid)?.contenido }}</p>
                </div>
                <!-- Audio -->
                <div v-if="m.tipo === 'template'" class="space-y-1">
                  <span class="text-[8px] font-black uppercase tracking-widest opacity-50">📋 Plantilla</span>
                  <p class="text-sm text-white whitespace-pre-wrap">{{ m.contenido }}</p>
                </div>
                <div v-else-if="m.tipo === 'audio'" class="wa-audio">
                  <audio controls :src="mediaUrl(m.mediaId, m.mediaMime)" class="h-8 max-w-[220px]" preload="none" />
                </div>
                <!-- Imagen -->
                <div v-else-if="m.tipo === 'image'">
                  <img v-if="mediaUrl(m.mediaId, m.mediaMime)" :src="mediaUrl(m.mediaId, m.mediaMime)" class="rounded-lg max-w-[220px] cursor-pointer" @click="verImagen(m.mediaId)" alt="imagen" />
                  <div v-else class="w-[180px] h-[120px] rounded-lg bg-white/5 flex items-center justify-center text-xs text-white/50 text-center px-2"
                    :class="{ 'cursor-pointer': mediaFallida[m.mediaId] }" @click="reintentarMedia(m.mediaId, m.mediaMime)">
                    {{ mediaFallida[m.mediaId] ? '📷 No se pudo cargar · toca para reintentar' : '📷 Cargando…' }}
                  </div>
                  <p v-if="m.contenido && m.contenido !== '[Imagen]'" class="text-xs mt-1 text-white/80">{{ m.contenido }}</p>
                </div>
                <!-- Documento -->
                <div v-else-if="m.tipo === 'document'" class="wa-doc">
                  <span class="text-2xl">📄</span>
                  <div>
                    <p class="text-xs font-bold text-white">{{ m.contenido }}</p>
                    <a :href="mediaUrl(m.mediaId, m.mediaMime) || undefined" :download="m.contenido || 'archivo'" target="_blank" class="text-[10px] text-[#de1f27]">Descargar</a>
                  </div>
                </div>
                <!-- Texto / otros -->
                <p v-else class="text-sm text-white whitespace-pre-wrap">{{ m.contenido }}</p>

                <div class="wa-meta">
                  <!-- Quién del equipo lo envió (o aprobó, si lo escribió el agente) -->
                  <span v-if="m.enviadoPor" class="mr-1 opacity-80">{{ m.contenido?.startsWith('🤖') ? `aprobó ${m.enviadoPor}` : m.enviadoPor }} ·</span>
                  <span>{{ formatHora(m.timestamp) }}</span>
                  <span v-if="m.estado === 'failed'" class="ml-1 font-bold text-orange-300">⚠️ No se entregó</span>
                  <span v-else-if="m.direccion === 'OUTBOUND'" class="ml-1 text-[#53bdeb]">
                    {{ m.estado === 'read' ? '✓✓' : m.estado === 'delivered' ? '✓✓' : '✓' }}
                  </span>
                </div>
              </div>

              <!-- Botón citar -->
              <button class="wa-quote-btn" @click="citar(m)" title="Responder">↩</button>
            </div>
          </template>
        </div>

        <!-- Barra de entrada -->
        <div class="wa-input-area">
          <!-- Borrador del agente: no sale hasta que alguien lo apruebe -->
          <div v-if="borrador" class="mb-3 rounded-2xl border border-purple-200 bg-purple-50 p-3 space-y-2">
            <div class="flex items-center justify-between">
              <p class="text-[11px] font-black uppercase tracking-wider text-purple-700">🤖 Propuesta del agente · aún no se ha enviado</p>
              <span class="text-[10px] text-slate-400">{{ formatHora(borrador.creadoEn) }}</span>
            </div>
            <textarea v-model="textoBorrador" rows="4"
              class="w-full rounded-xl bg-white border border-purple-200 text-sm text-slate-800 p-3 focus:outline-none focus:border-purple-400 resize-y"></textarea>
            <p v-for="d in borrador.documentos" :key="d.link" class="text-xs text-purple-700">
              📄 Adjunto: <a :href="d.link" target="_blank" class="underline">{{ d.caption }}</a>
            </p>
            <div class="flex gap-2 justify-end">
              <button @click="descartarBorrador" :disabled="procesandoBorrador"
                class="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-300">
                🗑️ Descartar
              </button>
              <button @click="enviarBorrador" :disabled="procesandoBorrador || !textoBorrador.trim()"
                class="px-3 py-1.5 rounded-lg text-xs font-black text-white bg-purple-600 hover:bg-purple-500 disabled:opacity-50">
                ✅ {{ textoBorrador.trim() !== (borrador.contenido || '').trim() ? 'Enviar editado' : 'Aprobar y enviar' }}
              </button>
            </div>
          </div>

          <!-- Mensaje citado activo -->
          <div v-if="mensajeCitado" class="wa-cite-preview">
            <div class="flex-1 min-w-0">
              <p class="text-[10px] text-[#de1f27] font-bold">Respondiendo a</p>
              <p class="text-xs text-slate-600 truncate">{{ mensajeCitado.contenido }}</p>
            </div>
            <button @click="mensajeCitado = null" class="text-slate-400 hover:text-slate-700 text-lg ml-2">×</button>
          </div>

          <!-- Bloqueo si ventana cerrada -->
          <div v-if="!conversacionActual.ventanaAbierta" class="wa-ventana-cerrada">
            🔒 Ventana de 24h cerrada — solo puedes enviar templates aprobados
          </div>

          <div v-else class="flex items-end gap-2">
            <!-- Input oculto para archivos -->
            <input ref="fileInput" type="file" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx"
              class="hidden" @change="onFileSelected" />
            <!-- Botón adjuntar -->
            <button @click="fileInput.click()" :disabled="enviando" title="Enviar archivo o foto"
              class="wa-attach-btn">
              📎
            </button>
            <textarea v-model="textoNuevo" ref="inputRef"
              placeholder="Escribe un mensaje..."
              rows="1"
              class="wa-textarea"
              @keydown.enter.exact.prevent="enviar"
              @input="autoResize"
            />
            <button @click="enviar" :disabled="!textoNuevo.trim() || enviando"
              class="wa-send-btn" :class="{ 'opacity-50': !textoNuevo.trim() || enviando }">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </div>
        </div>
      </template>
    </main>

    <!-- Modal imagen -->
    <div v-if="imagenModal" class="fixed inset-0 bg-black/90 z-[9000] flex items-center justify-center" @click="imagenModal = null">
      <img :src="imagenModal" class="max-w-[90vw] max-h-[90vh] object-contain rounded-lg" />
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import api from '@/api/axios.js';
import { useRoute } from 'vue-router';
import { obtenerTokenPush } from '@/composables/usePushNotifications';

const conversaciones = ref([]);
const conversacionActual = ref(null);
const mensajes = ref([]);
const cargandoMensajes = ref(false);
const borrador = ref(null);
const resumen = ref({ texto: '', cargando: false, error: '', abierto: true });
const textoBorrador = ref('');
const procesandoBorrador = ref(false);
const textoNuevo = ref('');
const enviando = ref(false);
const mensajeCitado = ref(null);
const busqueda = ref('');
const chatBody = ref(null);
const inputRef = ref(null);
const fileInput = ref(null);
const imagenModal = ref(null);
const sidebarOpen = ref(true);
const perfilAbierto = ref(false);
const atBottom = ref(true);
const totalSinLeer = computed(() => conversaciones.value.reduce((n, c) => n + (c.sinLeer || 0), 0));

const fotosCompartidas = computed(() =>
  mensajes.value.filter(m => m.tipo === 'image').slice(-18)
);

let ws = null;
let wsReconnectTimer = null;
let pollTimer = null;
let desmontado = false;

// ── DATOS ───────────────────────────────────────────────────────────

const conversacionesFiltradas = computed(() => {
  const q = busqueda.value.toLowerCase();
  return conversaciones.value.filter(c =>
    !q || (c.nombre || '').toLowerCase().includes(q) || c.telefono.includes(q)
    // Sin nombre guardado: el del cliente o la mascota viene en el texto de la plantilla
    || (c.soloPlantillas && (c.ultimoMensaje || '').toLowerCase().includes(q))
  );
});

async function cargarConversaciones() {
  const { data } = await api.get('/admin/wa/conversaciones');
  conversaciones.value = data;
  // Actualizar la conversación activa si está abierta
  if (conversacionActual.value) {
    const actualizada = data.find(c => c.telefono === conversacionActual.value.telefono);
    if (actualizada) {
      conversacionActual.value = actualizada;
      // Si el chat está abierto en pantalla, lo que llegue ya se está leyendo
      if (actualizada.sinLeer > 0 && document.visibilityState === 'visible') {
        actualizada.sinLeer = 0;
        api.post(`/admin/wa/conversaciones/${actualizada.telefono}/leer`).catch(() => {});
      }
    }
  }
}

async function abrirConversacion(conv) {
  perfilAbierto.value = false;
  conversacionActual.value = conv;
  cargandoMensajes.value = true;
  mensajes.value = [];
  mensajeCitado.value = null;
  atBottom.value = true;
  borrador.value = null;
  cargarBorrador(conv.telefono);
  // Sin mensajes del cliente no hay conversación que resumir
  if (conv.soloPlantillas) resumen.value = { ...resumen.value, cargando: false, error: '', texto: '' };
  else cargarResumen(conv.telefono);
  try {
    const { data } = await api.get(`/admin/wa/conversaciones/${conv.telefono}/mensajes`);
    mensajes.value = data;
    await api.post(`/admin/wa/conversaciones/${conv.telefono}/leer`);
    conv.sinLeer = 0;
    await nextTick();
    scrollAbajo(true);
    // Segundo intento por si las imágenes tardan en renderizarse
    setTimeout(() => scrollAbajo(true), 300);
  } finally {
    cargandoMensajes.value = false;
  }
}

// ── ACCIONES ────────────────────────────────────────────────────────

// El back solo llama a la IA si hay mensajes nuevos desde el último resumen
async function cargarResumen(telefono, actualizar = false) {
  resumen.value = { ...resumen.value, cargando: true, error: '', texto: actualizar ? resumen.value.texto : '' };
  try {
    const { data } = await api.get(`/admin/wa/conversaciones/${telefono}/resumen`, { params: actualizar ? { actualizar: true } : {} });
    if (conversacionActual.value?.telefono !== telefono) return;
    resumen.value = { ...resumen.value, cargando: false, texto: data.resumen || '' };
  } catch {
    if (conversacionActual.value?.telefono !== telefono) return;
    resumen.value = { ...resumen.value, cargando: false, error: 'No se pudo generar el resumen' };
  }
}

async function cargarBorrador(telefono) {
  const { data, status } = await api.get(`/admin/wa/conversaciones/${telefono}/borrador`);
  if (conversacionActual.value?.telefono !== telefono) return;
  const nuevo = status === 200 ? data : null;
  // Si ya lo estaban editando, no pisar el texto
  if (!nuevo || nuevo.id !== borrador.value?.id) textoBorrador.value = nuevo?.contenido || '';
  borrador.value = nuevo;
}

async function enviarBorrador() {
  if (!borrador.value || procesandoBorrador.value) return;
  procesandoBorrador.value = true;
  try {
    const editado = textoBorrador.value.trim() !== (borrador.value.contenido || '').trim();
    await api.post(`/admin/wa/borradores/${borrador.value.id}/enviar`, editado ? { texto: textoBorrador.value } : {});
    borrador.value = null;
  } catch (e) {
    alert(e.response?.data?.error || 'No se pudo enviar el borrador');
  } finally {
    procesandoBorrador.value = false;
  }
}

async function descartarBorrador() {
  if (!borrador.value || procesandoBorrador.value) return;
  if (!confirm('¿Descartar la propuesta del agente? Puedes responder tú a mano.')) return;
  procesandoBorrador.value = true;
  try {
    await api.post(`/admin/wa/borradores/${borrador.value.id}/descartar`);
    borrador.value = null;
  } finally {
    procesandoBorrador.value = false;
  }
}

async function tomarControl() {
  // El servidor anota el nombre de quien tiene la sesión abierta
  const { data } = await api.post(`/admin/wa/conversaciones/${conversacionActual.value.telefono}/tomar`);
  conversacionActual.value.modo = 'HUMAN';
  conversacionActual.value.asesor = data?.asesor || 'Asesor';
}

async function resolver() {
  if (!confirm('¿Marcar como resuelta y devolver al bot?')) return;
  await api.post(`/admin/wa/conversaciones/${conversacionActual.value.telefono}/resolver`);
  conversacionActual.value.modo = 'BOT';
  conversacionActual.value.asesor = null;
  conversacionActual.value.metaAiActivo = false;
}

async function devolverIA() {
  if (!confirm('¿Devolver esta conversación al agente IA?')) return;
  await api.post(`/admin/wa/conversaciones/${conversacionActual.value.telefono}/devolverIA`);
  conversacionActual.value.modo = 'BOT';
  conversacionActual.value.asesor = null;
  conversacionActual.value.metaAiActivo = true;
}

async function enviar() {
  const texto = textoNuevo.value.trim();
  if (!texto || enviando.value) return;
  enviando.value = true;
  try {
    await api.post(`/admin/wa/conversaciones/${conversacionActual.value.telefono}/enviar`, {
      texto,
      contextoWamid: mensajeCitado.value?.wamid || null,
    });
    textoNuevo.value = '';
    mensajeCitado.value = null;
    borrador.value = null; // el backend descarta la propuesta del agente al responder a mano
    if (inputRef.value) inputRef.value.style.height = 'auto';
  } catch (e) {
    const err = e.response?.data?.error;
    if (err === 'ventana_cerrada') {
      conversacionActual.value.ventanaAbierta = false;
    } else {
      alert('Error al enviar: ' + (e.response?.data?.mensaje || e.message));
    }
  } finally {
    enviando.value = false;
  }
}

function citar(m) {
  mensajeCitado.value = m;
  nextTick(() => inputRef.value?.focus());
}

async function onFileSelected(e) {
  const file = e.target.files?.[0];
  if (!file || !conversacionActual.value?.telefono) return;
  e.target.value = '';
  enviando.value = true;
  try {
    const form = new FormData();
    form.append('file', file);
    await api.post(
      `/admin/wa/conversaciones/${conversacionActual.value.telefono}/enviar-media`,
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  } catch (e) {
    const err = e.response?.data?.error;
    if (err === 'ventana_cerrada') {
      conversacionActual.value.ventanaAbierta = false;
    } else {
      alert('Error al enviar archivo: ' + (e.response?.data?.mensaje || e.message));
    }
  } finally {
    enviando.value = false;
  }
}

// ── WEBSOCKET ────────────────────────────────────────────────────────

function conectarWS() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  const apiHost = (import.meta.env.VITE_API_URL || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '') || `${location.hostname}:8080`;
  // El servidor exige la sesión: el token va como subprotocolo porque el WebSocket no acepta headers
  const token = localStorage.getItem('ps_token');
  if (!token) return;
  ws = new WebSocket(`${proto}://${apiHost}/ws/wa-panel`, ['bearer', token]);

  ws.onopen = () => {
    detenerPolling();
    refrescar(); // por si llegaron mensajes mientras estuvo desconectado
  };

  ws.onmessage = async (e) => {
    const ev = JSON.parse(e.data);
    if (ev.type === 'message') {
      // Sonido si es mensaje entrante
      if (ev.direccion === 'INBOUND') reproducirSonido();
      // Agregar mensaje a la conversación activa
      if (conversacionActual.value?.telefono === ev.telefono) {
        mensajes.value.push({
          id: ev.id, wamid: ev.wamid, direccion: ev.direccion,
          tipo: ev.tipoMensaje, contenido: ev.contenido,
          mediaId: ev.mediaId, estado: ev.estado,
          contextoWamid: ev.contextoWamid, timestamp: ev.timestamp,
          enviadoPor: ev.enviadoPor,
        });
        await nextTick();
        scrollAbajo();
      }
      // Actualizar lista de conversaciones
      await cargarConversaciones();
    } else if (ev.type === 'status') {
      const m = mensajes.value.find(x => x.wamid === ev.wamid);
      if (m) m.estado = ev.estado;
    } else if (ev.type === 'borrador') {
      if (conversacionActual.value?.telefono === ev.telefono) await cargarBorrador(ev.telefono);
      await cargarConversaciones();
    }
  };

  ws.onclose = () => {
    if (desmontado) return;
    iniciarPolling();
    wsReconnectTimer = setTimeout(conectarWS, 3000);
  };
}

// Respaldo solo mientras el WebSocket está caído
async function refrescar() {
  await cargarConversaciones();
  if (conversacionActual.value?.telefono) {
    const tel = conversacionActual.value.telefono;
    cargarBorrador(tel);
    const resp = await api.get(`/admin/wa/conversaciones/${tel}/mensajes`);
    const nuevos = resp.data;
    if (nuevos.length !== mensajes.value.length) {
      const hayNuevoInbound = nuevos.slice(mensajes.value.length).some(m => m.direccion === 'INBOUND');
      if (hayNuevoInbound) reproducirSonido();
      mensajes.value = nuevos;
      await nextTick();
      scrollAbajo();
    }
  }
}

function iniciarPolling() {
  if (!pollTimer) pollTimer = setInterval(refrescar, 3000);
}

function detenerPolling() {
  clearInterval(pollTimer);
  pollTimer = null;
}

// ── HELPERS ─────────────────────────────────────────────────────────

// El endpoint de media requiere el JWT en el header Authorization, que un <img src> no envía.
// Por eso se descarga con axios y se muestra como blob URL (cacheado por mediaId).
const mediaBlobs = reactive({});
const mediaFallida = reactive({});
const mediaPendiente = new Set();

async function cargarMedia(mediaId, mime) {
  mediaPendiente.add(mediaId);
  delete mediaFallida[mediaId];
  try {
    const { data } = await api.get(`/admin/wa/media/${mediaId}`, { responseType: 'blob', timeout: 60000 });
    const blob = mime ? new Blob([data], { type: mime }) : data;
    mediaBlobs[mediaId] = URL.createObjectURL(blob);
  } catch (e) {
    mediaFallida[mediaId] = true;
  }
}

function reintentarMedia(mediaId, mime) {
  if (!mediaFallida[mediaId]) return;
  cargarMedia(mediaId, mime);
}

function mediaUrl(mediaId, mime) {
  if (!mediaId) return '';
  if (mediaBlobs[mediaId]) return mediaBlobs[mediaId];
  if (!mediaPendiente.has(mediaId)) cargarMedia(mediaId, mime);
  return '';
}

function verImagen(mediaId) {
  imagenModal.value = mediaBlobs[mediaId] || null;
}

function getMsgByWamid(wamid) {
  return mensajes.value.find(m => m.wamid === wamid) || null;
}

function scrollToMsg(wamid) {
  const el = chatBody.value?.querySelector(`[data-wamid="${wamid}"]`);
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function scrollAbajo(forzar = false) {
  if (!chatBody.value) return;
  const { scrollTop, scrollHeight, clientHeight } = chatBody.value;
  const distancia = scrollHeight - scrollTop - clientHeight;
  if (forzar || distancia < 200) {
    chatBody.value.scrollTop = chatBody.value.scrollHeight;
    atBottom.value = true;
  }
}

function onScroll() {
  if (!chatBody.value) return;
  const { scrollTop, scrollHeight, clientHeight } = chatBody.value;
  atBottom.value = scrollHeight - scrollTop - clientHeight < 80;
}

function autoResize(e) {
  e.target.style.height = 'auto';
  e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
}

function iniciales(nombre) {
  if (!nombre) return '?';
  return nombre.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase();
}

function formatTel(tel) {
  if (!tel) return '';
  return '+' + tel.replace(/(\d{2})(\d{3})(\d{3})(\d{4})/, '$1 $2 $3 $4');
}

function formatHora(ts) {
  if (!ts) return '';
  const d = new Date(typeof ts === 'number' ? ts : ts);
  const hoy = new Date();
  const esHoy = d.toDateString() === hoy.toDateString();
  if (esHoy) return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit' });
}

function resumeMensaje(conv) {
  const tipo = conv.ultimoMensajeTipo;
  if (tipo === 'audio') return '🎤 Nota de voz';
  if (tipo === 'image') return '📷 Imagen';
  if (tipo === 'video') return '🎥 Video';
  if (tipo === 'document') return '📄 Documento';
  if (tipo === 'template') return '📋 ' + (conv.ultimoMensaje || 'Plantilla');
  return conv.ultimoMensaje || '';
}

// ── SONIDO ───────────────────────────────────────────────────────────

function reproducirSonido() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch (_) {}
}

// ── CICLO DE VIDA ────────────────────────────────────────────────────

// ── APP INSTALABLE Y AVISOS PUSH ─────────────────────────────────────

const route = useRoute();
const avisos = ref('inactivos'); // activos | inactivos | bloqueados | no-soportado | instalar-iphone

const esIphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
const instalada = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

const tituloAvisos = computed(() => ({
  activos: 'Avisos activos en este dispositivo (clic para enviar una prueba)',
  inactivos: 'Activar avisos en este dispositivo',
  bloqueados: 'Los avisos están bloqueados en la configuración del navegador',
  'no-soportado': 'Este navegador no soporta avisos',
  'instalar-iphone': 'En iPhone primero instala la app: Compartir → Agregar a inicio',
}[avisos.value]));

function estadoInicialAvisos() {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    return esIphone && !instalada ? 'instalar-iphone' : 'no-soportado';
  }
  if (Notification.permission === 'denied') return 'bloqueados';
  let guardado = null;
  try { guardado = localStorage.getItem('ps_wa_push_token'); } catch { /* sin almacenamiento */ }
  return Notification.permission === 'granted' && guardado ? 'activos' : 'inactivos';
}

async function registrarCelular() {
  const token = await obtenerTokenPush();
  if (!token) throw new Error('Firebase no entregó token');
  await api.post('/admin/wa/push-token', { token });
  try { localStorage.setItem('ps_wa_push_token', token); } catch { /* sin almacenamiento */ }
}

async function clicAvisos() {
  if (avisos.value === 'instalar-iphone') {
    alert('En iPhone los avisos solo llegan con la app instalada:\n\n1. Abre esta página en Safari\n2. Toca Compartir ⬆️\n3. "Agregar a pantalla de inicio"\n4. Abre la app desde el ícono y toca 🔕 otra vez');
    return;
  }
  if (avisos.value === 'no-soportado') return alert('Este navegador no soporta avisos. Usa Chrome (Android/PC) o la app instalada en iPhone.');
  if (avisos.value === 'bloqueados') return alert('Los avisos están bloqueados. Actívalos en la configuración del navegador para este sitio y recarga.');
  if (avisos.value === 'activos') {
    const { data } = await api.post('/admin/wa/push-token/probar');
    return alert('Aviso de prueba: ' + (data.resultados || []).join(', ') + '\n\nSi tienes el panel abierto en primer plano, puede que no se vea; ciérralo un momento.');
  }
  const permiso = await Notification.requestPermission();
  if (permiso !== 'granted') { avisos.value = permiso === 'denied' ? 'bloqueados' : 'inactivos'; return; }
  try {
    await registrarCelular();
    avisos.value = 'activos';
  } catch (e) {
    alert('No se pudieron activar los avisos: ' + (e?.message || e));
  }
}

function instalarManifest() {
  const agregados = [];
  const add = (tag, attrs) => {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
    agregados.push(el);
  };
  add('link', { rel: 'manifest', href: '/whatsapp.webmanifest' });
  add('link', { rel: 'apple-touch-icon', href: '/images/app-whatsapp/icono-180.png' });
  add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'apple-mobile-web-app-title', content: 'WhatsApp PS' });
  add('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' });
  return () => agregados.forEach(el => el.remove());
}

// Al tocar un aviso se abre /admin/whatsapp?tel=… → ir directo a ese chat
async function abrirChatDeLaUrl() {
  const tel = route.query.tel;
  if (!tel) return;
  const conv = conversaciones.value.find(c => c.telefono === tel);
  if (conv && conversacionActual.value?.telefono !== tel) await abrirConversacion(conv);
}

watch(() => route.query.tel, abrirChatDeLaUrl);

// Burbujita con el número en el ícono de la app instalada (iPhone 16.4+ con avisos activos, Android según el celular)
watch(totalSinLeer, (n) => {
  try {
    if (n > 0) navigator.setAppBadge?.(n);
    else navigator.clearAppBadge?.();
  } catch { /* el navegador no lo soporta */ }
}, { immediate: true });

const quitarManifest = instalarManifest();

onUnmounted(() => {
  desmontado = true;
  detenerPolling();
  clearTimeout(wsReconnectTimer);
  ws?.close();
  Object.values(mediaBlobs).forEach(url => URL.revokeObjectURL(url));
  quitarManifest();
});

onMounted(async () => {
  avisos.value = estadoInicialAvisos();
  // El token de Firebase puede cambiar: si ya había permiso, se vuelve a registrar en silencio
  if (avisos.value === 'activos') registrarCelular().catch(() => {});
  await cargarConversaciones();
  await abrirChatDeLaUrl();
  iniciarPolling();
  conectarWS();
});
</script>

<style scoped>
/* ── PALETA PET STATION ─────────────────────────────────────────────
   Fondo: blanco / #eef2f8 (chat) — barras en azul #152c77
   Azul medio:  #152c77  (headers, acciones)
   Azul claro:  #1e3a8a  (hover, inputs)
   Rojo:        #de1f27  (acento, enviar, badges)
   Rojo oscuro: #b01920  (hover rojo)
   ──────────────────────────────────────────────────────────────── */

.wa-panel {
  display: flex;
  height: 100vh;
  height: 100dvh;
  background: #ffffff;
  font-family: system-ui, sans-serif;
  overflow: hidden;
}

/* SIDEBAR */
.wa-sidebar {
  width: 360px;
  min-width: 280px;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  overflow: hidden;
}
.wa-sidebar-header {
  background: #152c77;
  padding: 10px 16px;
  /* App instalada en iPhone: no quedar debajo de la hora y la batería */
  padding-top: max(10px, env(safe-area-inset-top));
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wa-conv-list {
  flex: 1;
  overflow-y: auto;
}
.wa-conv-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.1s;
  text-align: left;
}
.wa-conv-item:hover { background: #f1f5ff; }
.wa-conv-item.active { background: #e0e8ff; }
.wa-avatar {
  width: 44px; height: 44px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-weight: 800; font-size: 15px; color: white;
  flex-shrink: 0;
}
.wa-avatar-sm {
  width: 36px; height: 36px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-weight: 800; font-size: 12px; color: white;
  flex-shrink: 0;
}

/* CHAT */
.wa-chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #eef2f8;
  min-width: 0;
  position: relative;
  overflow: hidden;
}
.wa-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.wa-chat-header {
  background: #152c77;
  padding: 8px 16px;
  padding-top: max(8px, env(safe-area-inset-top));
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  min-height: 56px;
}
.wa-resumen {
  background: #eef2ff;
  border-bottom: 1px solid #dbe3ff;
  padding: 8px 16px;
  max-height: 30vh;
  overflow-y: auto;
  flex-shrink: 0;
}
.wa-btn-action {
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  color: white;
  transition: background 0.15s;
}

/* MENSAJES — fondo con patrón sutil de huellas */
.wa-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  background-color: #eef2f8;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' opacity='0.06'%3E%3Ctext x='10' y='40' font-size='32'%3E🐾%3C/text%3E%3C/svg%3E");
}
.wa-msg-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  margin-bottom: 2px;
  position: relative;
}
.wa-msg-wrapper.outbound { flex-direction: row-reverse; }
.wa-msg-wrapper .wa-quote-btn {
  opacity: 0;
  background: rgba(21,44,119,0.6);
  border-radius: 50%;
  width: 24px; height: 24px;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; color: white;
  transition: opacity 0.15s;
  flex-shrink: 0;
}
.wa-msg-wrapper:hover .wa-quote-btn { opacity: 1; }

.wa-bubble {
  max-width: 65%;
  min-width: 60px;
  padding: 6px 10px 4px;
  border-radius: 10px;
  position: relative;
  word-break: break-word;
}
/* Inbound: azul oscuro con borde izquierdo sutil */
.wa-bubble.inbound {
  background: #152c77;
  border-bottom-left-radius: 0;
}
/* Outbound: rojo Pet Station */
.wa-bubble.outbound {
  background: #de1f27;
  border-bottom-right-radius: 0;
}
.wa-meta {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 2px;
  font-size: 10px;
  color: rgba(255,255,255,0.5);
  margin-top: 2px;
}
.wa-quote {
  background: rgba(0,0,0,0.25);
  border-left: 3px solid rgba(255,255,255,0.5);
  padding: 4px 8px;
  border-radius: 4px;
  margin-bottom: 6px;
  cursor: pointer;
}
.wa-audio { padding: 4px 0; }
.wa-doc { display: flex; align-items: center; gap: 10px; padding: 4px 0; }

/* INPUT */
.wa-input-area {
  background: #ffffff;
  padding: 10px 16px;
  padding-bottom: max(10px, env(safe-area-inset-bottom));
  border-top: 1px solid #e5e7eb;
}
.wa-textarea {
  flex: 1;
  background: #f1f5f9;
  color: #1f2937;
  border-radius: 24px;
  padding: 9px 16px;
  font-size: 14px;
  resize: none;
  outline: none;
  max-height: 120px;
  line-height: 1.4;
  border: 1px solid #e2e8f0;
}
.wa-textarea::placeholder { color: #94a3b8; }
.wa-send-btn {
  background: #de1f27;
  color: white;
  border-radius: 50%;
  width: 40px; height: 40px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  transition: background 0.15s;
}
.wa-send-btn:hover:not(:disabled) { background: #b01920; }
.wa-cite-preview {
  display: flex;
  align-items: center;
  background: #f1f5f9;
  border-left: 3px solid #de1f27;
  padding: 6px 10px;
  border-radius: 6px;
  margin-bottom: 8px;
}
.wa-ventana-cerrada {
  text-align: center;
  color: #b45309;
  font-size: 12px;
  font-weight: 600;
  padding: 10px;
  background: #fef3c7;
  border-radius: 8px;
}

.wa-attach-btn {
  background: #f1f5f9;
  border-radius: 50%;
  width: 40px; height: 40px;
  display: flex; align-items: center; justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  transition: background 0.15s;
  border: 1px solid #e2e8f0;
}
.wa-attach-btn:hover:not(:disabled) { background: #e2e8f0; }
.wa-attach-btn:disabled { opacity: 0.5; }

/* Botón ir al final */
.wa-scroll-bottom {
  position: absolute;
  bottom: 80px;
  right: 16px;
  z-index: 20;
  background: #de1f27;
  color: white;
  border-radius: 50%;
  width: 36px; height: 36px;
  font-size: 18px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 2px 10px rgba(222,31,39,0.5);
  transition: background 0.15s;
}
.wa-scroll-bottom:hover { background: #b01920; }

/* PERFIL LATERAL */
.wa-perfil {
  width: 300px;
  min-width: 260px;
  background: #ffffff;
  border-left: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.wa-perfil-header {
  background: #152c77;
  padding: 12px 16px;
  padding-top: max(12px, env(safe-area-inset-top));
  display: flex;
  align-items: center;
  min-height: 56px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.wa-perfil-body {
  flex: 1;
  overflow-y: auto;
}
.wa-perfil-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 0;
  border-bottom: 1px solid #f1f5f9;
}

/* Scrollbars */
.wa-conv-list::-webkit-scrollbar,
.wa-messages::-webkit-scrollbar,
.wa-perfil-body::-webkit-scrollbar { width: 3px; }
.wa-conv-list::-webkit-scrollbar-thumb,
.wa-messages::-webkit-scrollbar-thumb,
.wa-perfil-body::-webkit-scrollbar-thumb { background: #de1f27; border-radius: 10px; }

/* Buscador */
.wa-sidebar input {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  color: #1f2937;
}
.wa-sidebar input::placeholder { color: #94a3b8; }

/* Responsive móvil */
@media (max-width: 768px) {
  .wa-panel { position: relative; overflow: hidden; }

  .wa-sidebar {
    position: absolute;
    inset: 0;
    width: 100%;
    z-index: 10;
    transition: transform 0.25s ease;
  }

  .wa-panel.chat-open .wa-sidebar {
    transform: translateX(-100%);
    pointer-events: none;
  }

  .wa-chat {
    position: absolute;
    inset: 0;
    z-index: 5;
    overflow: hidden;
  }

  .wa-perfil {
    position: absolute;
    inset: 0;
    width: 100%;
    z-index: 15;
    border-left: none;
  }

  .wa-bubble { max-width: 85%; }
  .wa-messages { overflow-x: hidden; }
  .wa-input-area { overflow-x: hidden; }
}
</style>
