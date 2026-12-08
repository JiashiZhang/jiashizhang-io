import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from "@astrojs/tailwind";

// https://astro.build/config
export default defineConfig({
  site: 'https://jiashizhang.io',
  integrations: [mdx(), sitemap(), tailwind()],
  // Old pages that were removed: send visitors to the home page.
  redirects: {
    '/projects': '/',
    '/services': '/',
    '/store': '/',
    '/blog': '/',
    '/cv': '/',
  },
});