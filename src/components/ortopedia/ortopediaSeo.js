export const URL_PAGINA = 'https://petstationvet.com/servicios/ortopedia';

export const ORTOPEDIA_SEO = {
  titulo: 'Ortopedia Veterinaria · TPLO y Ligamento Cruzado en Chía | Pet Station',
  descripcion: 'Ortopedia y traumatología veterinaria en Chía, cerca del norte de Bogotá, con el Dr. Pedro Fontecha (+20 años de experiencia). Ligamento cruzado (TPLO, TTA), luxación de rótula, cadera y fracturas en perros y gatos.',
  url: URL_PAGINA,
  imagen: 'https://petstationvet.com/images/ortopedia/ortopedia-campana-whatsapp.jpg',
};

export const tratamientos = [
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

export const faqs = [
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
    r: 'Depende del diagnóstico y de la técnica. En el cotizador de esta página puedes ver el valor estimado de cada cirugía; por ejemplo, la TPLO para ligamento cruzado cuesta $4.581.500. El presupuesto final te lo damos después de la valoración y las radiografías, antes de programar la cirugía.',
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

export function ortopediaJsonLd() {
  return {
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
  };
}
