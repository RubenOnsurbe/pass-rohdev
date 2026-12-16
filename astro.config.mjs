import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
// Sitio estático. Sin adaptador de servidor ni rutas de API.
// inlineStylesheets: 'never' → el CSS va en archivos externos, para que la CSP
// no necesite 'unsafe-inline' en style-src.
export default defineConfig({
  site: 'https://pass.rohdev.es',
  output: 'static',
  build: {
    inlineStylesheets: 'never',
  },
  // Sin inlining de assets pequeños: los scripts y fuentes quedan como archivos
  // propios (CSP: script-src y font-src 'self', sin data: ni 'unsafe-inline').
  vite: {
    build: {
      assetsInlineLimit: 0,
      // Los diccionarios de zxcvbn (checker-engine) pesan unos 2,5 MB, pero solo se
      // descargan al usar «Comprobar». No afectan a la carga inicial.
      chunkSizeWarningLimit: 3000,
    },
  },
  integrations: [tailwind({ applyBaseStyles: false })],
});
