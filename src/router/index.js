import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../components/views/HomeView.vue'
import Servicios from '../components/views/ServiciosView.vue'
import PetExpediente from '../components/profile/PetExpediente.vue'
import AgendarCita from '../components/appointments/AgendarCita.vue'
import ProfileSelector from '../components/home/ProfileSelector.vue'
import TiendaView from '../components/views/TiendaView.vue'
import AdminDashboard from '../components/views/admin/AdminDashboard.vue';
import AdminLoginView from '../components/views/admin/AdminLoginView.vue';
import WhatsAppPanel from '../components/views/admin/WhatsAppPanel.vue';
import AdminInstagram from '../components/views/admin/AdminInstagram.vue';
import AdminSocial from '../components/views/admin/AdminSocial.vue';
import AdminIgDms from '../components/views/admin/AdminIgDms.vue';
import PrivacyView from '../components/views/legal/PrivacyView.vue';
import TermsView from '../components/views/legal/TermsView.vue';

const routes = [
  { 
    path: '/', 
    name: 'Home', 
    component: HomeView,
    meta: {
      title: 'Veterinaria en Chía - Especialistas y Pet Shop | Pet Station',
      description: 'Clínica veterinaria líder en Chía. Medicina interna, cirugía, peluquería, tienda de mascotas y trámites de viaje internacional. Tu aliado en salud animal.'
    }
  },
  { 
    path: '/servicios', 
    component: Servicios,
    meta: {
      title: 'Servicios Veterinarios Integrales en Chía | Pet Station',
      description: 'Portafolio completo de salud animal: Medicina interna, cirugía, laboratorio clínico e imágenes diagnósticas en Chía.'
    }
  },
  { 
    path: '/servicios/peluqueria', 
    component: () => import('../components/views/PeluqueriaView.vue'),
    meta: {
      title: 'Peluquería Canina y Spa de Mascotas en Chía | Pet Station',
      description: 'Grooming profesional y baños medicados para perros y gatos en Chía. Estética animal con los mejores productos dermatológicos.'
    }
  },
  { 
    path: '/servicios/medicina', 
    component: () => import('../components/views/MedicinaView.vue'),
    meta: {
      title: 'Consultas Médicas y Especialistas Veterinarios Chía | Pet Station',
      description: 'Atención médica experta: Vacunación, desparasitación, cirugía y medicina interna para tu mascota en Chía y Cundinamarca.'
    }
  },
  { 
    path: '/servicios/viajes', 
    component: () => import('../components/views/ViajesView.vue'),
    meta: {
      title: 'Viajar con Mascotas a USA y Europa - Trámites ICA | Pet Station',
      description: 'Expertos en certificados de viaje internacional, serología de rabia, microchips y permisos CDC/ICA para exportación de mascotas.'
    }
  },
  {
    path: '/servicios/guarderia',
    component: () => import('../components/views/GuarderiaView.vue'),
    meta: {
      title: 'Guardería Canina Campestre y Hotel en Chía | Pet Station',
      description: 'El mejor cuidado para tu perro mientras no estás. Zonas verdes, recreación dirigida y supervisión veterinaria constante.'
    }
  },
  {
    path: '/servicios/ortopedia',
    component: () => import('../components/views/OrtopediaView.vue'),
    meta: {
      title: 'Ortopedista Veterinario en Chía · TPLO, Ligamento Cruzado y Fracturas | Pet Station',
      description: 'Ortopedia y traumatología veterinaria en Chía con el Dr. Pedro Fontecha, +20 años de experiencia. Ligamento cruzado (TPLO, TTA), luxación de rótula, cadera y fracturas en perros y gatos.'
    }
  },
  {
    path: '/seleccionar-perfil',
    component: ProfileSelector,
    meta: { requiresAuth: true, title: 'Selecciona tu Mascota | Pet Station' }
  },
  {
    path: '/expediente',
    component: PetExpediente,
    meta: { requiresAuth: true, title: 'Historia Clínica y Expediente Digital | Pet Station' }
  },
  {
    path: '/agendar', 
    component: AgendarCita,
    meta: {
      title: 'Agendar Cita Veterinaria Online Chía | Pet Station',
      description: 'Reserva tu cita médica, baño o servicio de guardería fácil y rápido. Disponibilidad en tiempo real.'
    }
  },
  { 
    path: '/tienda', 
    component: TiendaView,
    meta: {
      title: 'Pet Shop Online Chía - Alimento Premium y Farmacia | Pet Station',
      description: 'Tienda de mascotas con domicilio en Chía. Encuentra Royal Canin, Bravecto y farmacia veterinaria especializada.'
    }
  },
  {
    path: '/tienda/producto/:id',
    name: 'ProductoDetalle',
    component: () => import('../components/views/ProductoDetalleView.vue'),
    props: true,
    meta: { 
      title: 'Detalle de Producto - Pet Shop Chía | Pet Station',
      description: 'Compra los mejores productos para tu mascota con entrega rápida en Chía y alrededores.'
    }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: () => import('../components/views/CheckoutView.vue'),
    meta: { title: 'Finalizar Compra Segura | Pet Station' }
  },
  {
    path: '/acceso',
    name: 'AdminLogin',
    component: AdminLoginView,
    meta: { title: 'Acceso Interno | Pet Station' }
  },
  {
    path: '/admin/whatsapp',
    name: 'WhatsAppPanel',
    component: WhatsAppPanel,
    // Administradores limitados con la sección WhatsApp; el servidor bloquea al resto
    meta: { requiresAdmin: true, permitirGestor: true, title: 'WhatsApp Panel | Pet Station' }
  },
  {
    path: '/admin/instagram',
    name: 'AdminInstagram',
    component: AdminInstagram,
    meta: { requiresAdmin: true, title: 'Instagram Automatizaciones | Pet Station' }
  },
  {
    path: '/admin/instagram/dms',
    name: 'AdminIgDms',
    component: AdminIgDms,
    meta: { requiresAdmin: true, title: 'Instagram DMs | Pet Station' }
  },
  {
    path: '/admin/social',
    name: 'AdminSocial',
    component: AdminSocial,
    meta: { requiresAdmin: true, title: 'Herramientas Sociales | Pet Station' }
  },
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { 
      requiresAuth: true, 
      requiresAdmin: true,
      // Administradores limitados: el panel les muestra solo sus pestañas y el servidor bloquea el resto
      permitirGestor: true,
      title: 'Panel Administrativo | Pet Station' 
    }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/components/auth/ResetPassword.vue'),
    meta: { title: 'Recuperar Contraseña | Pet Station' }
  },
  {
    path: '/activar',
    name: 'ActivarCuenta',
    component: () => import('@/components/views/ActivarCuentaView.vue'),
    meta: { title: 'Activa tu Cuenta | Pet Station' }
  },
  {
    path: '/privacy',
    name: 'Privacy',
    component: PrivacyView,
    meta: { title: 'Política de Privacidad | Pet Station' }
  },
  {
    path: '/terms',
    name: 'Terms',
    component: TermsView,
    meta: { title: 'Términos y Condiciones | Pet Station' }
  },
  {
    path: '/politicas',
    name: 'Politicas',
    component: () => import('../components/views/legal/PoliticasView.vue'),
    meta: { title: 'Envíos y Devoluciones | Pet Station' }
  },
  {
  path: '/promo-gaita',
  alias: '/promo-gaita/',
  name: 'GaitaPromo',
  component: () => import('../components/views/GaitaPromo.vue'),
  meta: {
        title: '¡Beneficio Exclusivo @LaGaita! 🐾 | Pet Station',
        description: 'Recibe un 20% o 30% de descuento en grooming para tus peluditos. ¡Agenda tu primera visita hoy!',
      },
},
  {
    path: '/pagar',
    name: 'PagoBold',
    component: () => import('@/components/views/PagoBoldView.vue'),
    meta: { title: 'Pago Seguro | Pet Station' }
  },
  {
    path: '/pago-exitoso',
    name: 'PagoExito',
    component: () => import('@/components/views/PagoExitoView.vue'),
    meta: { title: '¡Pago Confirmado! | Pet Station' }
  },
  {
    path: '/rastrear',
    name: 'RastrearPedido',
    component: () => import('@/components/views/RastrearPedidoView.vue'),
    meta: { title: 'Rastrea tu Pedido | Pet Station' }
  },
  {
    path: '/domiciliario',
    name: 'Domiciliario',
    component: () => import('@/components/views/DomiciliarioView.vue'),
    meta: { title: 'Portal Domiciliario | Pet Station' }
  },
  {
    path: '/equipo',
    name: 'Equipo',
    component: () => import('@/components/views/EquipoView.vue'),
    meta: { title: 'Mi Jornada | Pet Station' }
  },
  {
    path: '/aviso-legal',
    name: 'AvisoLegal',
    component: () => import('@/components/views/legal/AvisoLegal.vue'),
    meta: { title: 'Aviso Legal | Pet Station' }
  },
  {
    path: '/formularios/peluqueria',
    name: 'FormularioPeluqueria',
    component: () => import('@/components/views/formularios/FormularioPeluqueria.vue'),
    meta: { title: 'Formato Peluquería | Pet Station' }
  },
  {
    path: '/formularios/guarderia',
    name: 'FormulariosGuarderia',
    component: () => import('@/components/views/formularios/FormulariaGuarderia.vue'),
    meta: { title: 'Formato Guardería | Pet Station' }
  },
  {
    path: '/formularios/vacunacion',
    name: 'FormularioVacunacion',
    component: () => import('@/components/views/formularios/FormularioVacunacion.vue'),
    meta: { title: 'Formato Vacunación | Pet Station' }
  },
  {
    path: '/formularios/:slug(hospitalizacion|medicacion|cirugia|eutanasia|declinacion|anestesia|muestras|costos|radiografias)',
    name: 'FormularioClinico',
    component: () => import('@/components/views/formularios/FormularioClinico.vue'),
    meta: { title: 'Documento para firmar | Pet Station' }
  },
  {
    path: '/formularios/firmar',
    name: 'FirmarFormato',
    component: () => import('@/components/views/formularios/FirmarFormato.vue'),
    meta: { title: 'Documento para firmar | Pet Station' }
  },
  {
    path: '/admin/formularios',
    name: 'AdminFormularios',
    component: () => import('@/components/views/admin/AdminFormularios.vue'),
    meta: { title: 'Formularios | Admin Pet Station' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/components/views/NotFoundView.vue'),
    meta: { title: 'Página no encontrada | Pet Station' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0, behavior: 'smooth' };
  }
});

router.beforeEach((to, from, next) => {
  // Bold a veces redirige a la raíz "/" en vez de "/pago-exitoso".
  // Si detectamos sus parámetros en cualquier ruta, mandamos a la pantalla de éxito.
  if (to.query['bold-tx-status'] && to.path !== '/pago-exitoso') {
    return next({ path: '/pago-exitoso', query: to.query });
  }

  const title = to.meta.title || 'Pet Station - Veterinaria en Chía';
  const description = to.meta.description || 'La mejor clínica veterinaria y tienda de mascotas en Chía. Especialistas en medicina interna, cirugía, peluquería, farmacia y trámites de viaje internacional.';

  document.title = title;

  // Meta description
  let metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', description);

  // OG tags
  let ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);

  let ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);

  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute('content', 'https://petstationvet.com' + to.path);

  // Twitter Cards
  let twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle) twTitle.setAttribute('content', title);

  let twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc) twDesc.setAttribute('content', description);

  // Canonical
  let canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', 'https://petstationvet.com' + to.path);

  const token = localStorage.getItem('ps_token');
  const sessionStr = localStorage.getItem('ps_session');
  const session = sessionStr ? JSON.parse(sessionStr) : null;
  const userRol = session?.tutor?.rol || session?.rol;

  if (to.meta.requiresAuth && !token) {
    return next({ path: '/', query: { login_required: 'true' } });
  }

  const esAdmin = userRol === 'ROLE_ADMIN' || userRol === 'ADMIN'
    || (to.meta.permitirGestor && (userRol === 'ROLE_GESTOR' || session?.tutor?.panelAdmin));
  if (to.meta.requiresAdmin && !esAdmin) {
    return next('/acceso');
  }

  next();
});

router.afterEach((to) => {
  if (window.dataLayer) {
    window.dataLayer.push({
      event: 'pageview',
      pagePath: to.fullPath,
      pageTitle: to.meta.title || document.title
    });
  }
});

export default router