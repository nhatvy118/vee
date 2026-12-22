import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const backend = process.env.VEE_BACKEND ?? 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    // Allow Paseo public tunnels (Cloudflare quick tunnel, Tailscale Funnel) to reach the dev server.
    allowedHosts: ['.trycloudflare.com', '.ts.net'],
    proxy: { '/api': backend, '/uploads': backend },
  },
})
