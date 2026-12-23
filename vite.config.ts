import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // Allow Paseo public tunnels (Cloudflare quick tunnel, Tailscale Funnel) to reach the dev server.
    allowedHosts: ['.trycloudflare.com', '.ts.net'],
    // Vite does not run Vercel functions; in development /api is answered by the deployed site.
    proxy: { '/api': { target: 'https://vee-sepia.vercel.app', changeOrigin: true } },
  },
})
