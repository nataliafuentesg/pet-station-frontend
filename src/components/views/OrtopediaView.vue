<script setup>
import { ref, onMounted } from 'vue';
import { useSeo } from '@/composables/useSeo';
import { useJsonLd } from '@/composables/useJsonLd';
import { useReveal } from '@/composables/useReveal';
import { useTracking } from '@/composables/useTracking';
import { useWaTracking } from '@/composables/useWaTracking';
import CotizadorOrtopedia from '@/components/ortopedia/CotizadorOrtopedia.vue';
import AgendaOrtopedia from '@/components/ortopedia/AgendaOrtopedia.vue';

const { trackViewService } = useTracking();
const { trackView, trackWaClick } = useWaTracking();

const URL_PAGINA = 'https://petstationvet.com/servicios/ortopedia';
const TELEFONO = '573208221778';

const waLink = (motivo) => {
  const msj = `Hola Pet Station! 🐾\nQuiero una valoración de ortopedia con el Dr. Fontecha${motivo ? ` por: *${motivo}*` : ''}.`;
  return `https://wa.me/${TELEFONO}?text=${encodeURIComponent(msj)}`;
};

const clickWa = (origen) => trackWaClick('ortopedia-' + origen);

const senales = [
  'Cojea o deja de apoyar una pata, aunque sea por momentos.',
  'Le cuesta levantarse, subir escaleras o saltar al carro o al sofá.',
  'Se sienta con una pata estirada hacia un lado.',
  'La rodilla "se sale": camina dando saltitos con una pata trasera.',
  'Se queja o se aparta cuando le tocan la cadera, el codo o la rodilla.',
  'Tuvo un accidente, una caída o un atropello y no camina bien.',
];

const tratamientos = [
  {
    titulo: 'Rotura de ligamento cruzado',
    clave: 'TPLO · TTA · Extracapsular',
    texto: 'Es la causa más común de cojera de una pata trasera en perros. Estabilizamos la rodilla con TPLO (osteotomía de nivelación de la meseta tibial), TTA o TTA Rapid según el tamaño, la edad y la actividad de tu perro, y tratamos el menisco si está lesionado.',
  },
  {
    titulo: 'Luxación de rótula',
    clave: 'Transposición de la tuberosidad tibial',
    texto: 'Muy frecuente en razas pequeñas como Yorkshire, Poodle, Pomerania y Chihuahua. Corregimos el alineamiento de la rodilla con transposición de la tuberosidad tibial, capsulorrafia y, cuando hace falta, profundización del surco troclear.',
  },
  {
    titulo: 'Cadera: displasia, luxación y fracturas',
    clave: 'Artroplastia · Toggle pin · Placa',
    texto: 'Tratamos la luxación coxofemoral con reducción cerrada, sutura iliotrocantérica o toggle pin; las fracturas de acetábulo, ilion y cabeza femoral; y realizamos artroplastia en perros grandes, perros pequeños y gatos.',
  },
  {
    titulo: 'Fracturas en perros y gatos',
    clave: 'Placas · Clavo interlock · Fijador externo',
    texto: 'Fémur, tibia, húmero, radio, cúbito, escápula, pelvis y mandíbula. Elegimos la fijación adecuada para cada hueso: placas bloqueadas, clavo interlock, Tie-In, agujas o fijador externo.',
  },
  {
    titulo: 'Codo y hombro',
    clave: 'Displasia de codo · OCD · Bíceps',
    texto: 'Fragmentación del proceso coronoides, no unión del proceso ancóneo, OCD de hombro y de codo, luxación de codo y lesiones del tendón del bíceps (tenotomía y tenodesis).',
  },
  {
    titulo: 'Carpo, tarso y lesiones de ligamentos',
    clave: 'Artrodesis · Reconstrucción de colaterales',
    texto: 'Artrodesis pancarpal, pantarsal y tarsometatarsiana, reconstrucción de ligamentos colaterales de carpo, rodilla y tarso, y reparación de tendones.',
  },
];

const casos = [
  {
    titulo: 'Fractura de ilion bilateral',
    detalle: 'Perro Caniche politraumatizado. Osteosíntesis con placas.',
    antes: '/images/ortopedia/fractura-ilion-perro-antes.webp',
    despues: '/images/ortopedia/fractura-ilion-perro-despues.webp',
    alt: 'Radiografía de fractura de ilion en perro',
    etiquetas: ['Antes', 'Después'],
  },
  {
    titulo: 'Fractura de húmero en gato',
    detalle: 'Placa bloqueada y aguja intramedular.',
    antes: '/images/ortopedia/fractura-humero-gato-antes.webp',
    despues: '/images/ortopedia/fractura-humero-gato-despues.webp',
    alt: 'Radiografía de fractura de húmero en gato',
    etiquetas: ['Antes', 'Después'],
  },
  {
    titulo: 'Fractura de cúbito en gato',
    detalle: 'Osteosíntesis con placa.',
    antes: '/images/ortopedia/fractura-cubito-gato-antes.webp',
    despues: '/images/ortopedia/fractura-cubito-gato-despues.webp',
    alt: 'Radiografía de fractura de cúbito en gato',
    etiquetas: ['Antes', 'Después'],
  },
  {
    titulo: 'Rotura de ligamento cruzado',
    detalle: 'Controles posquirúrgicos con TPLO y con TTA.',
    antes: '/images/ortopedia/tplo-ligamento-cruzado-perro.webp',
    despues: '/images/ortopedia/tta-ligamento-cruzado-perro.webp',
    alt: 'Radiografía de rodilla de perro operada con',
    etiquetas: ['TPLO', 'TTA'],
  },
];

const pasos = [
  { titulo: 'Valoración', texto: 'El Dr. Fontecha examina a tu mascota, revisa cómo camina y palpa la articulación afectada.' },
  { titulo: 'Diagnóstico', texto: 'Con radiografías confirmamos la lesión. Si ya tienes radiografías, tráelas a la cita.' },
  { titulo: 'Plan y presupuesto', texto: 'Te explicamos la técnica recomendada, la recuperación esperada y el presupuesto antes de programar.' },
  { titulo: 'Cirugía y controles', texto: 'Operamos con anestesia monitoreada y hacemos los controles radiográficos hasta que vuelva a caminar bien.' },
];

const faqs = [
  {
    p: '¿Cómo sé si mi perro tiene roto el ligamento cruzado?',
    r: 'Lo más común es una cojera repentina de una pata trasera, sobre todo después de correr o saltar, o una cojera que va y viene. A veces se sienta con la pata hacia un lado. El diagnóstico lo confirma el ortopedista con un examen de la rodilla y radiografías.',
  },
  {
    p: '¿Qué es mejor, TPLO o TTA?',
    r: 'Las dos técnicas estabilizan la rodilla cambiando su geometría para que el perro pueda apoyar sin el ligamento. La TPLO suele preferirse en perros medianos y grandes o muy activos; la TTA es una buena alternativa en algunos casos. El Dr. Fontecha recomienda la técnica según la anatomía de la rodilla de tu perro en la radiografía.',
  },
  {
    p: '¿Cuánto dura la recuperación de una cirugía ortopédica?',
    r: 'Depende del procedimiento, pero en cirugías como la TPLO o la reparación de una fractura el hueso suele necesitar entre 8 y 12 semanas de reposo controlado, con paseos cortos con correa y controles radiográficos. Muchos perros empiezan a apoyar la pata en los primeros días.',
  },
  {
    p: '¿Cuánto cuesta una cirugía de ortopedia para perros?',
    r: 'Depende del diagnóstico y de la técnica. En el cotizador de esta página puedes ver el valor estimado de cada cirugía, con honorarios, materiales de osteosíntesis e IVA incluidos; por ejemplo, la TPLO para ligamento cruzado cuesta $5.132.000. El presupuesto final te lo damos después de la valoración y las radiografías, antes de programar la cirugía.',
  },
  {
    p: '¿También operan gatos?',
    r: 'Sí. Tratamos fracturas, luxaciones y lesiones articulares en gatos, con implantes adecuados para su tamaño.',
  },
  {
    p: '¿Mi perro pequeño puede tener luxación de rótula?',
    r: 'Sí, es muy frecuente en razas pequeñas. Si tu perro camina por momentos en tres patas y luego vuelve a apoyar, puede ser la rótula. No todas las luxaciones necesitan cirugía; el grado se define en la valoración.',
  },
  {
    p: '¿Mi veterinario de confianza puede remitirme?',
    r: 'Sí. Recibimos pacientes remitidos por otras clínicas y, después de la cirugía, tu mascota puede seguir sus controles con su veterinario de siempre. Le enviamos el informe quirúrgico completo.',
  },
  {
    p: '¿Dónde atienden?',
    r: 'En Pet Station, Vía Guaymaral, 2 km antes de la Variante Chía–Cota, en Chía, Cundinamarca. Atendemos pacientes de Chía, Cajicá, Cota, Zipaquirá, Tenjo, Sopó y el norte de Bogotá.',
  },
];

const motivoAgenda = ref('');
const irAAgendar = (motivo) => {
  if (motivo) motivoAgenda.value = motivo;
  document.getElementById('agendar')?.scrollIntoView({ behavior: 'smooth' });
};

const abierta = ref(0);
const toggleFaq = (i) => { abierta.value = abierta.value === i ? -1 : i; };

onMounted(() => {
  trackViewService('Ortopedia Veterinaria');
  trackView('servicio', 'Ortopedia Veterinaria', '/servicios/ortopedia');
  useReveal();
  useSeo({
    titulo: 'Ortopedista Veterinario en Chía · TPLO, Ligamento Cruzado y Fracturas | Pet Station',
    descripcion: 'Ortopedia y traumatología veterinaria en Chía con el Dr. Pedro Fontecha, +20 años de experiencia. Ligamento cruzado (TPLO, TTA), luxación de rótula, cadera y fracturas en perros y gatos.',
    url: URL_PAGINA,
  });
  useJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': URL_PAGINA + '#pagina',
        url: URL_PAGINA,
        name: 'Ortopedia y traumatología veterinaria en Chía',
        inLanguage: 'es-CO',
        about: { '@id': URL_PAGINA + '#servicio' },
        primaryImageOfPage: 'https://petstationvet.com/images/ortopedia/ortopedia-veterinaria-chia.webp',
        breadcrumb: { '@id': URL_PAGINA + '#migas' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': URL_PAGINA + '#migas',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://petstationvet.com/' },
          { '@type': 'ListItem', position: 2, name: 'Servicios', item: 'https://petstationvet.com/servicios' },
          { '@type': 'ListItem', position: 3, name: 'Ortopedia veterinaria', item: URL_PAGINA },
        ],
      },
      {
        '@type': 'Service',
        '@id': URL_PAGINA + '#servicio',
        serviceType: 'Ortopedia y traumatología veterinaria',
        name: 'Cirugía ortopédica veterinaria para perros y gatos',
        description: 'Tratamiento quirúrgico de rotura de ligamento cruzado (TPLO, TTA), luxación de rótula, luxación y fracturas de cadera, fracturas de huesos largos, displasia de codo y artrodesis en perros y gatos.',
        url: URL_PAGINA,
        areaServed: ['Chía', 'Cajicá', 'Cota', 'Zipaquirá', 'Tenjo', 'Sopó', 'Bogotá'].map((n) => ({ '@type': 'City', name: n })),
        provider: {
          '@type': 'VeterinaryCare',
          name: 'Pet Station',
          url: 'https://petstationvet.com',
          telephone: '+573053462413',
          image: 'https://petstationvet.com/images/logo-pet-station.png',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Vía Guaymaral, 2km antes Variante Chía - Cota',
            addressLocality: 'Chía',
            addressRegion: 'Cundinamarca',
            postalCode: '250001',
            addressCountry: 'CO',
          },
          employee: { '@id': URL_PAGINA + '#dr-fontecha' },
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Procedimientos de ortopedia veterinaria',
          itemListElement: tratamientos.map((t) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: t.titulo, description: t.texto },
          })),
        },
      },
      {
        '@type': 'Person',
        '@id': URL_PAGINA + '#dr-fontecha',
        name: 'Pedro Fontecha Umaña',
        honorificPrefix: 'Dr.',
        jobTitle: 'Médico veterinario especialista en ortopedia y traumatología',
        knowsAbout: ['Ortopedia veterinaria', 'Traumatología veterinaria', 'TPLO', 'TTA', 'Osteosíntesis', 'Luxación de rótula'],
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad Autónoma de Barcelona' },
        worksFor: { '@type': 'VeterinaryCare', name: 'Pet Station', url: 'https://petstationvet.com' },
      },
      {
        '@type': 'FAQPage',
        '@id': URL_PAGINA + '#preguntas',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.p,
          acceptedAnswer: { '@type': 'Answer', text: f.r },
        })),
      },
    ],
  });
});
</script>

<template>
  <div class="min-h-screen bg-white dark:bg-[#050505] pt-5 md:pt-32 pb-20 transition-colors duration-500">
    <div class="max-w-7xl mx-auto px-4 md:px-6">

      <nav aria-label="Migas de pan" class="mb-8">
        <ol class="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <li><router-link to="/" class="hover:text-[#DE1F27] transition-colors">Inicio</router-link></li>
          <li aria-hidden="true">/</li>
          <li><router-link to="/servicios" class="hover:text-[#DE1F27] transition-colors">Servicios</router-link></li>
          <li aria-hidden="true">/</li>
          <li class="text-[#152C77] dark:text-white" aria-current="page">Ortopedia</li>
        </ol>
      </nav>

      <!-- Portada -->
      <section class="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center mb-24">
        <div class="space-y-6 text-center lg:text-left">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Ortopedia & traumatología veterinaria · Chía</span>
          <h1 class="text-4xl md:text-6xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            Ortopedista veterinario <span class="text-[#DE1F27]">en Chía.</span>
          </h1>
          <p class="text-slate-600 dark:text-slate-300 text-base md:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
            Cirugía de huesos y articulaciones para perros y gatos con el <strong class="text-[#152C77] dark:text-white">Dr. Pedro Fontecha Umaña</strong>,
            especialista con más de 20 años de experiencia en España y Colombia. Ligamento cruzado, luxación de rótula, cadera y fracturas.
          </p>
          <div class="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start pt-2">
            <a href="#agendar"
              class="inline-flex items-center justify-center gap-3 bg-[#152C77] hover:bg-[#DE1F27] text-white px-8 py-5 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest shadow-xl transition-all hover:scale-[1.02] active:scale-95">
              📅 Agendar valoración
            </a>
            <a href="#cotizador"
              class="inline-flex items-center justify-center gap-2 border-2 border-[#152C77] dark:border-white/30 text-[#152C77] dark:text-white px-8 py-5 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest hover:border-[#DE1F27] hover:text-[#DE1F27] transition-colors">
              Cotizar la cirugía
            </a>
          </div>
          <dl class="grid grid-cols-3 gap-4 pt-6 max-w-md mx-auto lg:mx-0">
            <div>
              <dt class="sr-only">Experiencia</dt>
              <dd class="text-2xl md:text-3xl font-[1000] text-[#152C77] dark:text-white">+20</dd>
              <dd class="text-[10px] font-bold uppercase text-slate-500">años de experiencia</dd>
            </div>
            <div>
              <dt class="sr-only">Procedimientos</dt>
              <dd class="text-2xl md:text-3xl font-[1000] text-[#152C77] dark:text-white">+80</dd>
              <dd class="text-[10px] font-bold uppercase text-slate-500">procedimientos</dd>
            </div>
            <div>
              <dt class="sr-only">Pacientes</dt>
              <dd class="text-2xl md:text-3xl font-[1000] text-[#152C77] dark:text-white">🐶 🐱</dd>
              <dd class="text-[10px] font-bold uppercase text-slate-500">perros y gatos</dd>
            </div>
          </dl>
        </div>
        <div class="rounded-[2.5rem] overflow-hidden bg-slate-100 dark:bg-white/5 shadow-2xl aspect-[16/9]">
          <img src="/images/ortopedia/ortopedia-veterinaria-chia.webp"
            alt="Perro con lesión de rodilla antes de la cirugía ortopédica y el mismo perro caminando recuperado"
            width="1800" height="1005" fetchpriority="high"
            class="w-full h-full object-cover" />
        </div>
      </section>

      <!-- Señales -->
      <section class="grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start mb-24" data-reveal>
        <div class="reveal-child space-y-4" style="--cd:0">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Señales de alerta</span>
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            ¿Cuándo llevar a tu mascota al ortopedista?
          </h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
            Una cojera que no mejora en pocos días casi nunca es "solo un golpe". Mientras antes se diagnostique una lesión
            de ligamento o una fractura, más opciones de tratamiento hay y mejor es la recuperación.
          </p>
        </div>
        <ul class="reveal-child grid sm:grid-cols-2 gap-3" style="--cd:1">
          <li v-for="s in senales" :key="s"
            class="flex gap-3 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl p-5 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            <span class="mt-1.5 w-2 h-2 rounded-full bg-[#DE1F27] shrink-0"></span>{{ s }}
          </li>
        </ul>
      </section>

      <!-- Qué tratamos -->
      <section id="que-tratamos" class="scroll-mt-32 mb-24">
        <div class="max-w-3xl mb-10 space-y-4">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Qué tratamos</span>
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            Cirugía ortopédica para perros y gatos
          </h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
            Resolvemos las lesiones ortopédicas más frecuentes y también los casos complejos: más de 80 procedimientos en
            rodilla, cadera, codo, hombro, carpo, tarso y mandíbula.
          </p>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-reveal>
          <article v-for="(t, i) in tratamientos" :key="t.titulo"
            class="reveal-child flex flex-col bg-slate-50 dark:bg-white/5 rounded-[2rem] p-8 border border-slate-100 dark:border-white/10 hover:border-[#152C77] dark:hover:border-[#DE1F27] hover:shadow-xl transition-all"
            :style="`--cd:${i}`">
            <span class="text-[9px] font-black uppercase text-[#DE1F27] tracking-widest">{{ t.clave }}</span>
            <h3 class="text-xl font-[1000] uppercase italic text-[#152C77] dark:text-white mt-2 mb-3 leading-tight">{{ t.titulo }}</h3>
            <p class="text-slate-600 dark:text-slate-400 text-sm leading-relaxed flex-1">{{ t.texto }}</p>
            <a :href="waLink(t.titulo)" target="_blank" rel="noopener" @click="clickWa('tratamiento')"
              class="mt-6 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#152C77] dark:text-white hover:text-[#DE1F27] hover:gap-3 transition-all">
              Consultar este caso →
            </a>
          </article>
        </div>
      </section>

      <!-- Cotizador -->
      <section id="cotizador" class="scroll-mt-32 mb-24">
        <div class="max-w-3xl mb-10 space-y-4">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Cotizador</span>
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            ¿Cuánto cuesta la cirugía ortopédica de tu mascota?
          </h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
            Si tu veterinario ya te dio un diagnóstico, búscalo aquí y mira el valor estimado de la cirugía. Luego envíanos
            la cotización por WhatsApp para agendar la valoración con el Dr. Fontecha.
          </p>
        </div>
        <CotizadorOrtopedia :telefono="TELEFONO" @agendar="irAAgendar" />
      </section>

      <!-- Agenda -->
      <section id="agendar" class="scroll-mt-32 mb-24">
        <div class="max-w-3xl mb-10 space-y-4">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Agenda en línea</span>
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            Agenda la valoración con el Dr. Fontecha
          </h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
            Elige uno de los horarios libres del especialista y deja tus datos. Te llega la confirmación por correo y WhatsApp.
          </p>
        </div>
        <AgendaOrtopedia :telefono="TELEFONO" :motivo="motivoAgenda" />
      </section>

      <!-- Especialista -->
      <section class="bg-[#152C77] rounded-[3rem] p-8 md:p-14 text-white relative overflow-hidden shadow-2xl mb-24" data-reveal>
        <div class="relative z-10 grid lg:grid-cols-2 gap-12">
          <div class="reveal-child space-y-6" style="--cd:0">
            <span class="text-[#FF8A8F] font-black uppercase text-[10px] tracking-widest">El especialista</span>
            <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic leading-[0.95] tracking-tighter">
              Dr. Pedro Fontecha Umaña
            </h2>
            <p class="text-white/80 leading-relaxed">
              Médico veterinario con formación en Colombia y España, especialista en ortopedia y traumatología de pequeños animales.
              Durante 13 años fue profesor asociado de Traumatología y Ortopedia en la Universidad Autónoma de Barcelona y trabajó
              12 años en el Hospital Clínic Veterinari de la UAB. Ahora opera en Pet Station, en Chía.
            </p>
            <div class="grid grid-cols-2 gap-4">
              <div class="bg-white/10 rounded-2xl p-5 border border-white/10">
                <b class="block text-3xl font-[1000]">+20</b>
                <span class="text-xs text-white/70">años de experiencia internacional</span>
              </div>
              <div class="bg-white/10 rounded-2xl p-5 border border-white/10">
                <b class="block text-3xl font-[1000]">13</b>
                <span class="text-xs text-white/70">años como profesor en la UAB</span>
              </div>
            </div>
          </div>
          <div class="reveal-child space-y-6" style="--cd:1">
            <div>
              <h3 class="font-[1000] uppercase italic text-lg mb-3">Trayectoria</h3>
              <ul class="space-y-3 text-sm text-white/80">
                <li><b class="text-white">2024 – 2025</b> · Hospital Veterinari Canis, Girona, España</li>
                <li><b class="text-white">2008 – 2025</b> · Servicio de cirugía ortopédica independiente, Barcelona y Cataluña</li>
                <li><b class="text-white">2007 – 2020</b> · Profesor asociado, Universidad Autónoma de Barcelona</li>
                <li><b class="text-white">2007 – 2019</b> · Hospital Clínic Veterinari UAB, Barcelona</li>
              </ul>
            </div>
            <div>
              <h3 class="font-[1000] uppercase italic text-lg mb-3">Formación y docencia</h3>
              <ul class="space-y-2 text-sm text-white/80 list-disc pl-5">
                <li>Capacitación en TPLO y TTA (Barcelona), prótesis total de cadera (Alemania) y cirugía de columna (Barcelona).</li>
                <li>Autor del libro "Estudio radiológico de las patologías articulares de la extremidad anterior del perro".</li>
                <li>Ponente en congresos internacionales AVEPA-SEVC y SECIVE.</li>
                <li>Publicaciones científicas sobre consolidación de fracturas y biomateriales.</li>
              </ul>
            </div>
          </div>
        </div>
        <div class="absolute -bottom-24 -right-24 w-64 h-64 bg-[#DE1F27] blur-[100px] opacity-40 rounded-full"></div>
      </section>

      <!-- Casos -->
      <section class="mb-24">
        <div class="max-w-3xl mb-10 space-y-4">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Casos reales</span>
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            Radiografías antes y después
          </h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">Pacientes operados por el Dr. Fontecha.</p>
        </div>
        <div class="grid md:grid-cols-2 gap-6" data-reveal>
          <figure v-for="(c, i) in casos" :key="c.titulo"
            class="reveal-child bg-slate-50 dark:bg-white/5 rounded-[2rem] p-4 border border-slate-100 dark:border-white/10"
            :style="`--cd:${i}`">
            <div class="grid grid-cols-2 gap-3">
              <div class="relative rounded-2xl overflow-hidden bg-black aspect-[4/5]">
                <img :src="c.antes" :alt="c.etiquetas[0] === 'Antes' ? `${c.alt} antes de la cirugía` : `${c.alt} TPLO`"
                  loading="lazy" class="w-full h-full object-cover" />
                <span class="absolute left-2 top-2 px-2 py-1 rounded-md text-[10px] font-black uppercase bg-[#DE1F27] text-white">{{ c.etiquetas[0] }}</span>
              </div>
              <div class="relative rounded-2xl overflow-hidden bg-black aspect-[4/5]">
                <img :src="c.despues" :alt="c.etiquetas[1] === 'Después' ? `${c.alt} después de la cirugía` : `${c.alt} TTA`"
                  loading="lazy" class="w-full h-full object-cover" />
                <span class="absolute left-2 top-2 px-2 py-1 rounded-md text-[10px] font-black uppercase bg-[#152C77] text-white">{{ c.etiquetas[1] }}</span>
              </div>
            </div>
            <figcaption class="px-2 pt-4 pb-2">
              <h3 class="font-[1000] uppercase italic text-[#152C77] dark:text-white">{{ c.titulo }}</h3>
              <p class="text-sm text-slate-500 dark:text-slate-400">{{ c.detalle }}</p>
            </figcaption>
          </figure>
        </div>
      </section>

      <!-- Proceso -->
      <section class="mb-24">
        <div class="max-w-3xl mb-10 space-y-4">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Cómo funciona</span>
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            De la cojera a volver a correr
          </h2>
        </div>
        <ol class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" data-reveal>
          <li v-for="(p, i) in pasos" :key="p.titulo" class="reveal-child space-y-3" :style="`--cd:${i}`">
            <span class="w-14 h-14 rounded-full bg-[#152C77] text-white flex items-center justify-center text-xl font-[1000]">{{ i + 1 }}</span>
            <h3 class="text-lg font-[1000] uppercase italic text-[#152C77] dark:text-white">{{ p.titulo }}</h3>
            <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{{ p.texto }}</p>
          </li>
        </ol>
      </section>

      <!-- Preguntas frecuentes -->
      <section class="grid lg:grid-cols-[1fr_1.6fr] gap-10 mb-24">
        <div class="space-y-4">
          <span class="text-[10px] font-black uppercase text-[#DE1F27] tracking-widest">Preguntas frecuentes</span>
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            Lo que más nos preguntan
          </h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
            ¿Tienes otra duda? Escríbenos y te respondemos por WhatsApp.
          </p>
        </div>
        <div class="divide-y divide-slate-200 dark:divide-white/10 border-y border-slate-200 dark:border-white/10">
          <div v-for="(f, i) in faqs" :key="f.p">
            <h3>
              <button type="button" @click="toggleFaq(i)" :aria-expanded="abierta === i" :aria-controls="`faq-${i}`"
                class="w-full flex items-center justify-between gap-4 py-5 text-left font-bold text-[#152C77] dark:text-white hover:text-[#DE1F27] transition-colors">
                <span>{{ f.p }}</span>
                <span class="text-2xl leading-none shrink-0 transition-transform" :class="abierta === i ? 'rotate-45' : ''">+</span>
              </button>
            </h3>
            <div :id="`faq-${i}`" v-show="abierta === i" class="pb-5 text-slate-600 dark:text-slate-400 leading-relaxed">{{ f.r }}</div>
          </div>
        </div>
      </section>

      <!-- Cierre -->
      <section class="bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-[3rem] p-8 md:p-14 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center" data-reveal>
        <div class="reveal-child space-y-4" style="--cd:0">
          <h2 class="text-3xl md:text-5xl font-[1000] uppercase italic text-[#152C77] dark:text-white leading-[0.95] tracking-tighter">
            Agenda la valoración <span class="text-[#DE1F27]">de ortopedia.</span>
          </h2>
          <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
            Estamos en la Vía Guaymaral, 2 km antes de la Variante Chía–Cota. Atendemos pacientes de Chía, Cajicá, Cota,
            Zipaquirá, Tenjo, Sopó y el norte de Bogotá. Si tu veterinario ya le tomó radiografías a tu mascota, tráelas.
          </p>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            ¿Buscas consulta general, vacunas o laboratorio? Mira
            <router-link to="/servicios/medicina" class="underline font-bold text-[#152C77] dark:text-white hover:text-[#DE1F27]">medicina veterinaria</router-link>
            o <router-link to="/servicios" class="underline font-bold text-[#152C77] dark:text-white hover:text-[#DE1F27]">todos nuestros servicios</router-link>.
          </p>
        </div>
        <div class="reveal-child flex flex-col gap-3" style="--cd:1">
          <a :href="waLink()" target="_blank" rel="noopener" @click="clickWa('cierre')"
            class="inline-flex items-center justify-center gap-3 bg-[#152C77] hover:bg-[#DE1F27] text-white px-8 py-5 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest shadow-xl transition-all hover:scale-[1.02] active:scale-95">
            💬 Escribir por WhatsApp
          </a>
          <a :href="`tel:+${TELEFONO}`"
            class="inline-flex items-center justify-center gap-2 border-2 border-[#152C77] dark:border-white/30 text-[#152C77] dark:text-white px-8 py-5 rounded-2xl font-[1000] uppercase text-[11px] tracking-widest hover:border-[#DE1F27] hover:text-[#DE1F27] transition-colors">
            📞 320 822 1778
          </a>
        </div>
      </section>

    </div>
  </div>
</template>
