// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://naman-gururani.github.io',
  // The résumé (/) and the game (/play/) are built by game/ with Vite into the
  // same dist, after this build; list them so the sitemap still has them.
  integrations: [sitemap({ customPages: ['https://naman-gururani.github.io/', 'https://naman-gururani.github.io/play/'] })],
  markdown: {
    shikiConfig: {
      // One theme per skin, not one dark theme on both. `defaultColor:
      // false` stops Shiki baking a colour into every span, so each
      // token carries --shiki-light/--shiki-dark and src/styles/blog.css
      // picks the skin the same way it picks every other token.
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
});
