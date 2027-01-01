import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Node 22.21.0 a un defaut : en HTTPS, le site s'arrete a la premiere requete HTTP/1.1
// (« server.shouldUpgradeCallback is not a function »). On ajoute la fonction si elle manque.
const correctifHttpsNode = {
  name: 'correctif-https-node',
  configureServer({ httpServer }) {
    if (httpServer && !httpServer.shouldUpgradeCallback) {
      httpServer.shouldUpgradeCallback = () => httpServer.listenerCount('upgrade') > 0
    }
  },
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  const backend = env.VITE_API_URL || 'http://localhost:8443'

  // HTTPS : scripts/activer-https.ps1 ecrit HTTPS_PFX et HTTPS_PASSPHRASE dans .env.local.
  // Sans ces lignes, le site reste en http://localhost:5173.
  const https = env.HTTPS_PFX
    ? {
        pfx: readFileSync(new URL(env.HTTPS_PFX, import.meta.url)),
        passphrase: env.HTTPS_PASSPHRASE,
      }
    : undefined

  return {
    plugins: [react(), correctifHttpsNode],
    server: {
      https,
      proxy: {
        // Tout ce qui commence par /api part vers le backend Spring Boot.
        // secure: false accepte le certificat local (auto-signe).
        '/api': { target: backend, changeOrigin: true, secure: false },
        // Les fichiers envoyes (CV, photos, diplomes) sont servis sous /media.
        '/media': { target: backend, changeOrigin: true, secure: false },
      },
    },
  }
})
