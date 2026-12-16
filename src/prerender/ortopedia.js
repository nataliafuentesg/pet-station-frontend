import { createSSRApp } from 'vue';
import { createRouter, createMemoryHistory } from 'vue-router';
import { renderToString } from 'vue/server-renderer';
import OrtopediaView from '@/components/views/OrtopediaView.vue';
import { ORTOPEDIA_SEO, ortopediaJsonLd } from '@/components/ortopedia/ortopediaSeo.js';

export async function render() {
  const app = createSSRApp(OrtopediaView);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:ruta(.*)*', component: { render: () => null } }],
  });
  app.use(router);
  await router.push('/servicios/ortopedia');
  await router.isReady();
  return { html: await renderToString(app), seo: ORTOPEDIA_SEO, jsonLd: ortopediaJsonLd() };
}
