import { defineConfig } from 'vite'
import { resumePlugin } from './vite-plugin-resume'

// Served from the site root, https://naman-gururani.github.io/, built into the
// same Pages artifact as the blog (the repo root's build runs Astro, then this):
//   /       — the résumé (index.html)
//   /play/  — the game (play/index.html)
export default defineConfig({
  base: '/',
  plugins: [resumePlugin()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      input: { main: 'index.html', play: 'play/index.html' },
      output: {
        manualChunks: { phaser: ['phaser'] },
      },
    },
  },
})
