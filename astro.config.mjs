// @ts-check
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://ardentsh.github.io',
  integrations: [icon(), sitemap()],
  // The cosmology direction was re-scoped to quantum gravity, and the gravity
  // page is offline for now (`offline: true` in src/config/site.ts), so both of
  // its URLs land on the home page instead of 404ing. To restore the page:
  // delete the '/research/gravity' line and point '/research/cosmology' back at
  // '/research/gravity'.
  // /cv is retired as a page, but the formatted PDF is still the CV, so the old
  // URL serves that instead of 404ing. The unfinished writing page and the old
  // intro are gone; their URLs go home.
  redirects: {
    '/research/gravity': '/',
    '/research/cosmology': '/',
    '/cv': '/cv/Arden_Tsang_CV.pdf',
    '/writing': '/',
    '/intro': '/',
  },
});