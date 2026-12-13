import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Tout ce qui commence par /api part vers le backend Spring Boot.
      '/api': { target: 'http://localhost:8443', changeOrigin: true },
      // Les fichiers envoyes (CV, photos, diplomes) sont servis sous /media.
      '/media': { target: 'http://localhost:8443', changeOrigin: true },
    },
  },
})